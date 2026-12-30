import assert from 'node:assert/strict';
import test from 'node:test';
import { nodeOf, play } from './play.mjs';
import { scaling } from './scaling.mjs';

const { initialState, nextState, describe } = scaling;
const { end, moments } = play(scaling, initialState);
const addedNode = (moment) => nodeOf(moment, 'node-4');

test('the new node is built step by step and ends as a replica', () => {
  assert.equal(addedNode(describe(initialState)).role, 'slot');
  assert.deepEqual(moments.map((moment) => addedNode(moment).role), ['server', 'installed', 'copying', 'replica', 'replica', 'replica']);
});

test('the other nodes and the writes stay as they are', () => {
  const others = (moment) => moment.drawing.nodes.filter(({ name }) => name !== 'node-4');
  for (const moment of moments) {
    assert.deepEqual(others(moment), others(describe(initialState)));
    assert.equal(moment.drawing.writesTo, 'node-1');
  }
});

test('the new node only gets reads once it follows the primary', () => {
  assert.deepEqual(moments.map(({ drawing }) => drawing.readsFrom.length), [2, 2, 2, 2, 3, 3]);
  for (const moment of moments) {
    if (moment.drawing.readsFrom.includes('node-4')) assert.equal(addedNode(moment).role, 'replica');
  }
});

test('the spare leaves the tray when the story starts and is back for the next visit', () => {
  assert.equal(describe(initialState).cue.isTrayEmpty, undefined);
  for (const { cue } of moments) assert.equal(cue.isTrayEmpty, true);
  assert.deepEqual(describe(nextState(end, { type: 'settle' })), describe(initialState));
});
