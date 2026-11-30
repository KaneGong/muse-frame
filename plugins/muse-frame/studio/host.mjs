import {TypertRemoteService} from '@deepseek-ai/dsh-typert-protocol';
import {StudioRuntime} from './runtime.mjs';

const serviceName = 'museFrameStudio';
const packageName = 'muse-frame-shot-planner';
const methods = ['open', 'state'];
const invocations = methods.map(method => ({
  id: packageName + '#' + serviceName + '/' + method,
  service: serviceName, namespace: serviceName, method,
  invocation:{kind:'direct'}, parameters:[], result:{mode:'src-json'},
}));

export function registerStudio(ctx) {
  const runtime = new StudioRuntime(ctx.get('dshHomePath')?.());
  class StudioService extends TypertRemoteService {
    constructor() { super(ctx, serviceName); }
    open() { requireOwner(this.ctx); return runtime.open(); }
    state() { requireOwner(this.ctx); return runtime.status; }
  }
  new StudioService();
  ctx.typert.register({package:packageName, face:'host', schemas:[], invocations,
    model:{services:[],events:[],objects:[]}});
  ctx.effect(() => () => runtime.close());
}

function requireOwner(ctx) {
  if (ctx.invocation?.peer?.principal?.kind !== 'owner') {
    throw Error('请在自己的本机 DSH 中打开摄影工作台。');
  }
}
