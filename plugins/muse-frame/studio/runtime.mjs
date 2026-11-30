import {spawn} from 'node:child_process';
import {access} from 'node:fs/promises';
import {homedir} from 'node:os';
import path from 'node:path';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';

const stageLabels = {
  download: '正在下载工作台资源…',
  verify: '正在校验工作台资源…',
  unpack: '正在展开工作台资源',
  start: '正在启动本机摄影工作台…',
};
const bootstrap = fileURLToPath(new URL('./runtime.py', import.meta.url));
const relativePython = process.platform === 'win32' ? ['python.exe'] : ['bin', 'python3'];

async function findPython(home) {
  const installed = path.join(home, 'dsh-runtimes', 'dsh-primary-runtime');
  const besideNode = path.resolve(path.dirname(process.execPath), process.platform === 'win32' ? '../..' : '../../..');
  const candidates = [
    path.join(installed, 'dependencies', 'python', ...relativePython),
    path.join(besideNode, 'dependencies', 'python', ...relativePython),
  ];
  // The packaged desktop can provide the primary runtime directly before it has populated DSH_HOME.
  if (process.resourcesPath) {
    candidates.push(path.join(process.resourcesPath, 'runtime','primary-runtime','dependencies','python',...relativePython));
  }
  const executableDir = path.dirname(process.execPath);
  const desktopResources = process.platform === 'darwin'
    ? path.resolve(executableDir, '..', 'Resources')
    : path.join(executableDir, 'resources');
  candidates.push(path.join(desktopResources, 'runtime', 'primary-runtime', 'dependencies', 'python', ...relativePython));
  if (process.platform === 'darwin') {
    candidates.push(path.join('/Applications/DeepSeek Harness.app/Contents/Resources/runtime/primary-runtime/dependencies/python', ...relativePython));
  }
  for (const candidate of candidates) {
    try { await access(candidate); return candidate; } catch {}
  }
  throw Error('未找到 DSH 的内置 Python。请在带有工作区运行环境的本机 DSH Desktop 中打开。');
}

export class StudioRuntime {
  constructor(home = process.env.DSH_HOME || path.join(homedir(), '.dsh')) {
    this.home = home;
    this.directory = path.join(home, 'muse-frame-studio');
    this.status = {phase:'idle'};
    this.disposed = false;
  }

  open() {
    if (!this.disposed && ['idle','failed'].includes(this.status.phase)) {
      this.status = {phase:'preparing'};
      this.start().catch(error => {
        if (!this.disposed) this.status = {phase:'failed', message:error.message};
      });
    }
    return this.status;
  }

  async start() {
    const executable = await findPython(this.home);
    if (this.disposed) return;
    const child = spawn(executable, ['-I','-u',bootstrap,this.directory], {stdio:['pipe','pipe','pipe'],windowsHide:true});
    this.child = child;
    let failure = '';
    createInterface({input:child.stderr}).on('line', line => { if (line.trim()) failure = line.trim().slice(0,320); });
    createInterface({input:child.stdout}).on('line', line => {
      const update = /^progress (download|verify|unpack|start) (\d+)$/.exec(line.trim());
      if (update && !this.disposed) {
        const [, stage, amount] = update;
        const message = stage === 'unpack' ? stageLabels[stage] + ' ' + amount + '%' : stageLabels[stage];
        this.status = {phase:'preparing', message};
      }
      if (/^http:\/\/127\.0\.0\.1:\d+\/$/.test(line.trim()) && !this.disposed)
        this.status = {phase:'ready', url:line.trim()};
    });
    const fail = message => {
      if (this.child !== child || this.disposed) return;
      this.child = undefined;
      this.status = {phase:'failed',message};
    };
    child.once('error', () => fail('DSH 未能启动摄影工作台。请检查工作区运行环境后重试。'));
    child.once('exit', () => {
      if (this.disposed) return;
      fail(failure.includes('校验失败') ? '工作台资源校验失败，请重试。' :
        failure.includes('PIL') ? 'DSH 运行环境缺少 Pillow，请修复或更新 DSH。' :
        '工作台已停止或首次资源下载未成功，请检查网络后重试。');
    });
  }

  close() {
    this.disposed = true;
    if (this.child?.stdin.writable) this.child.stdin.end();
    this.status = {phase:'idle'};
  }
}
