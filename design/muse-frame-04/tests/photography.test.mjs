import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState, applyPlan, applyExpression} from '../creative-model.mjs';
import {studioShot} from '../photography-tasks.mjs';
import {compose} from '../shooting.mjs';

function sample() {
  const state = createInitialState();
  const shoot = applyPlan(state, state.currentShoot, 'portrait', {
    newShoot:true, replaceShots:true, independent:true, photoReferences:true
  });
  return [state, shoot, shoot.shots[0]];
}

test('photography review uses the preview text and the ordered photo bindings', () => {
  const [state, shoot, shot] = sample();
  applyExpression(state, shoot.id, shot.id, 'moment0');
  const plan = studioShot(state, shoot, shot);
  assert.deepEqual(plan.studioRoles, ['face', 'outfit', 'scene', 'pose']);
  assert.equal(plan.prompt, compose(state, shoot, shot).text);
  assert.match(plan.prompt, /笑意先到眼睛/);
  shot.poseMode = 'text';
  assert.deepEqual(studioShot(state, shoot, shot).studioRoles, ['face', 'outfit', 'scene']);
});

test('manual prompt is kept verbatim across preset changes', () => {
  const [state, shoot, shot] = sample();
  shoot.promptMode = 'custom';
  shoot.customPrompt = '窗边的人像。\n保留柔和的逆光。';
  applyExpression(state, shoot.id, shot.id, 'moment0');
  assert.equal(studioShot(state, shoot, shot).prompt, shoot.customPrompt);
});
