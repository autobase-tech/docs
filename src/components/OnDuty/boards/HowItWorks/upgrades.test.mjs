import assert from 'node:assert/strict';
import test from 'node:test';
import { namesOf, nodeOf, play } from './play.mjs';
import { upgrades } from './upgrades.mjs';

const { initialState, nextState, describe } = upgrades;
const versions = ({ drawing: { nodes } }) => nodes.map(({ version }) => version);
const { end, moments } = play(upgrades, initialState);

test('all nodes go from the old version to the new one, the first primary last', () => {
  assert.deepEqual(versions(describe(initialState)), ['18.1', '18.1', '18.1']);
  assert.deepEqual(moments.map((moment) => namesOf(moment, 'upgrading')), [[], ['node-2'], ['node-3'], [], ['node-1'], []]);
  assert.deepEqual(versions(moments.at(-1)), ['18.2', '18.2', '18.2']);
});

test('the primary is never the node that is being upgraded', () => {
  for (const moment of moments) {
    const { writesTo, nodes } = moment.drawing;
    assert.equal(nodes.filter(({ role }) => role === 'primary').length, 1);
    if (writesTo !== null) assert.equal(nodeOf(moment, writesTo).role, 'primary');
  }
});

test('reads never stop and never go to the primary or to a node that is away', () => {
  for (const moment of moments) {
    const { readsFrom } = moment.drawing;
    assert.ok(readsFrom.length > 0);
    for (const name of readsFrom) assert.ok(['replica', 'waiting'].includes(nodeOf(moment, name).role));
  }
});

test('writes pause once, for the switchover', () => {
  assert.deepEqual(moments.map(({ drawing }) => drawing.writesTo), ['node-1', 'node-1', 'node-1', null, 'node-2', 'node-2']);
});

test('it is no incident, and it starts over', () => {
  for (const { cue } of moments) assert.equal(cue.mood ?? cue.incidents, undefined);
  assert.deepEqual(moments.map(({ cue }) => cue.isTrayEmpty), [false, false, false, false, true, true]);
  assert.deepEqual(versions(describe(nextState(end, { type: 'start' }))), ['18.1', '18.1', '18.1']);
  assert.deepEqual(versions(describe(nextState(end, { type: 'settle' }))), ['18.1', '18.1', '18.1']);
});
