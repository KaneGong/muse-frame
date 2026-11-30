import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

export const name = 'muse-frame-shot-planner';
export const inject = ['skills'];

const directory = new URL('./skills/shot-planner/', import.meta.url);
const locator = new URL('SKILL.md', directory);
const skill = {
  name: 'shot-planner',
  provider: name,
  description: 'Draft a portrait shot plan or an outfit, pose or environment extraction prompt for Muse Frame.',
  invocation: {modelInvocable: true, userInvocable: true},
  source: 'bundled',
  resourceBase: {kind: 'directory', path: fileURLToPath(directory)},
};

export function apply(ctx) {
  registerPlanner(ctx);
}

export function registerPlanner(ctx, hostInstructions = '') {
  ctx.skills.registerProvider(() => ({
    name,
    list: async () => [{...skill, locator, rank: 0}],
    get: async () => {
      const content = await readFile(locator, 'utf8');
      return {...skill, content: hostInstructions ? content + '\n\n' + hostInstructions : content};
    },
  }));
}
