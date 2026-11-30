import {registerPlanner} from './dsh.mjs';
import {registerStudio} from './studio/host.mjs';

export {name, inject} from './dsh.mjs';

export function apply(ctx) {
  registerPlanner(ctx, 'Use the Muse Frame panel inside DeepSeek Harness. Direct users to the DSH sidebar or More → Muse Frame for platforms, photos, generation review and galleries. The installed plugin prepares the studio itself.');
  ctx.inject(['typert', 'dshHomePath'], registerStudio);
}
