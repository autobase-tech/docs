import assert from 'node:assert/strict';
import test from 'node:test';
import { failover } from './failover.mjs';
import { namesOf, nodeOf, play } from './play.mjs';

const { initialState, nextState, describe, steps } = failover;
const roles = ({ drawing: { nodes } }) => nodes.map(({ role }) => role);

test('a healthy cluster has one primary that serves the app and both replicas', () => {
  const rest = describe(initialState);
  assert.deepEqual(roles(rest), ['primary', 'replica', 'replica']);
  assert.equal(rest.drawing.writesTo, 'node-1');
  assert.equal(nodeOf(rest, 'node-2').source, 'node-1');
  assert.equal(nodeOf(rest, 'node-3').source, 'node-1');
  assert.deepEqual(rest.action, { type: 'start', label: 'Pull the plug on node-1' });
});

test('a failover visits every step and ends with a replica in charge', () => {
  const { end, moments } = play(failover, initialState);
  assert.equal(moments.length, steps.length + 1);
  assert.deepEqual(moments.map(roles), [
    ['down', 'waiting', 'waiting'],
    ['down', 'candidate', 'candidate'],
    ['down', 'primary', 'waiting'],
    ['down', 'primary', 'replica'],
    ['replica', 'primary', 'replica'],
    ['replica', 'primary', 'replica'],
  ]);
  assert.equal(end.runs, 1);
});

test('there is never more than one primary, and the app only writes to that one', () => {
  let state = initialState;
  for (let round = 1; round <= 3; round += 1) {
    const { end, moments } = play(failover, state);
    for (const moment of moments) {
      const primaries = namesOf(moment, 'primary');
      assert.ok(primaries.length <= 1);
      if (moment.drawing.writesTo !== null) assert.deepEqual(primaries, [moment.drawing.writesTo]);
    }
    assert.equal(moments.at(-1).cue.incidents, round);
    state = end;
  }
  assert.equal(describe(state).drawing.writesTo, 'node-1', 'after three failovers the first primary is back in charge');
});

test('an incident counts from the moment it starts', () => {
  const failing = nextState(initialState, { type: 'start' });
  assert.deepEqual(describe(failing).cue, { mood: 'alert', line: 'Noticed.', incidents: 1 });
  assert.equal(describe(nextState(failing, { type: 'settle' })).cue.incidents, 1);
});

test('a tab that was left keeps the new primary and goes back to quiet', () => {
  const { end } = play(failover, initialState);
  const settled = describe(nextState(end, { type: 'settle' }));
  assert.equal(settled.drawing.writesTo, 'node-2');
  assert.match(settled.summary, /^All quiet\. Every change on node-2 /);
  assert.equal(settled.cue.mood, undefined);
});
