const assert = require('node:assert/strict');
const path = require('node:path');
const {existsSync, realpathSync} = require('node:fs');
const { _electron: electron } = require('playwright');

async function verify() {
  const [binary, dataDir, phase] = process.argv.slice(2);
  const app = await electron.launch({
    executablePath: binary,
    args: ['--lang=zh-CN', '--user-data-dir=' + dataDir],
    timeout: 60000,
  });
  try {
    const page = await app.firstWindow({timeout: 45000});
    if (phase === 'initialize') {
      const manifest = path.join(process.env.DSH_HOME, 'profiles', 'desktop', 'package.json');
      await page.getByRole('button').first().waitFor({timeout: 50000});
      assert(existsSync(manifest), 'Desktop did not initialize its profile manifest');
      return;
    }
    const installed = await app.evaluate(({app}) => app.getPath('userData'));
    assert.equal(realpathSync.native(installed), realpathSync.native(dataDir));
    const button = (root, name) => root.getByRole('button', {name, exact: true}).first();
    const studio = page.frameLocator('iframe[title="Muse Frame 摄影工作台"]');
    const deadline = Date.now() + 65000;
    let opened = false;
    while (!opened && Date.now() < deadline) {
      const dialog = page.getByRole('dialog').last();
      const scope = await dialog.isVisible() ? dialog : page;
      const steps = [
        [/^(知道了|我知道了|明白了|进入应用|Got it|Understood|I understand|Enter( app)?|Open app)$/i, 'complete optional onboarding'],
        [/^(开始设置|Start setup|Get started|Start setting up)$/i, 'open onboarding'],
        [/^(跳过|Skip( setup)?|Skip for now)$/i, 'choose optional skip'],
        [/^(Muse Frame)$/, 'open studio'],
        [/^(更多|More)$/i, 'expand sidebar'],
      ];
      let action;
      for (const [names, label] of steps) {
        const target = button(scope, names);
        if (await target.isVisible() && await target.isEnabled()) {
          action = [target, label];
          break;
        }
      }
      if (action) {
        const [target, label] = action;
        await target.click({timeout: 4500});
        console.log('Desktop UI:', label);
        opened = label === 'open studio';
      }
      if (!opened) await page.waitForTimeout(650);
    }
    if (!opened) {
      const region = page.getByRole('dialog').last();
      const labels = await (await region.isVisible() ? region : page).getByRole('button').allTextContents();
      throw Error('Fresh desktop is waiting at: ' + labels.slice(0,20).join(' | ').slice(0,500));
    }
    const select = (id) => studio.locator('[data-action="' + id + '"]').first();
    await select('connections').waitFor({timeout: 120000});
    const sheet = studio.locator('#sheet');
    const start = Date.now();
    const history = [];
    const note = event => history.push([Date.now()-start, event]);
    const relevant = url => ['/api/state','/api/design-jobs','/api/lovart-login'].includes(new URL(url).pathname);
    page.on('request', r => { if (relevant(r.url())) note('request ' + new URL(r.url()).pathname); });
    page.on('response', r => { if (relevant(r.url())) note('response ' + new URL(r.url()).pathname + ' ' + r.status()); });
    page.on('console', m => { if (m.text().startsWith('mf-input:')) note(m.text()); });
    page.on('pageerror', e => note('pageerror ' + e.name));
    const frame = await page.locator('iframe[title="Muse Frame 摄影工作台"]').elementHandle();
    const content = await frame.contentFrame();
    const provider = sheet.locator('[data-action="native-platform"][data-id="lovart"]');
    for (let pass = 0; pass < 5; pass++) {
      if (pass > 0) {
        await sheet.locator('footer [data-action="close"]').click();
        await content.goto(content.url(), {waitUntil:'commit'});
        await select('connections').waitFor({timeout:30000});
      }
      await content.evaluate(() => {
        for (const name of ['pointerdown','pointerup','click']) document.addEventListener(name, e => {
          console.log('mf-input:' + name + ':' + (e.target.closest('[data-action]')?.dataset.action || '(other)'));
        }, true);
      });
      note('select connections: ' + pass);
      await select('connections').click();
      try { await provider.waitFor({timeout:10000}); }
      catch(error) {
        console.log('First click diagnostic', JSON.stringify(history));
        console.log('Panel state', await sheet.evaluate(d => ({open:d.open,heading:d.querySelector('h2')?.textContent})));
        throw error;
      }
    }
    for (const id of ['lovart','libtv','ark'])
      await sheet.locator('[data-action="native-platform"][data-id="' + id + '"]').waitFor();
    await sheet.locator('footer [data-action="close"]').click();
    for (const id of ['outfit','pose','scene']) {
      const chooser = page.waitForEvent('filechooser');
      await select('upload-' + id + '-reference').click();
      await (await chooser).setFiles(path.resolve(__dirname,'../design/muse-frame-04/assets/generated/plan-weekend-reading.webp'));
      assert((await studio.locator('#'+id+'-note').inputValue()).length > 100);
      await sheet.locator('footer [data-action="close"]').click();
      await select('studio-home').click();
    }
    console.log('Native DSH window: Muse Frame opened, three platforms and all three uploads verified.');
  } finally {
    await app.close();
  }
}
verify().catch(error => {
  console.error(String(error.message).replace(/https?:\/\/[^\s)]+/g,'[URL]').slice(0,1000));
  process.exitCode = 1;
});
