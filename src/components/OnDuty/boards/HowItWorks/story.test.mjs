import assert from 'node:assert/strict';
import test from 'node:test';
import { AT_REST, reducerFor, trafficOf } from './story.mjs';

const steps = [{ id: 'one' }, { id: 'two' }];
const nextState = reducerFor(steps);
const after = (...types) => types.reduce((state, type) => nextState(state, { type }), AT_REST);

test('a run goes through its steps and comes to rest', () => {
  assert.equal(after('start').step, 0);
  assert.equal(after('start', 'advance').step, 1);
  assert.deepEqual(after('start', 'advance', 'advance'), { step: null, runs: 1, isFresh: false });
});

test('a second start is ignored while a run goes on', () => {
  const running = after('start', 'advance');
  assert.equal(nextState(running, { type: 'start' }), running);
});

test('settling ends a run at once and makes the tab fresh', () => {
  assert.deepEqual(after('start', 'settle'), { step: null, runs: 1, isFresh: true });
  assert.deepEqual(after('start', 'advance', 'advance', 'settle'), { step: null, runs: 1, isFresh: true });
});

test('nothing changes when there is nothing to do', () => {
  assert.equal(after('settle'), AT_REST);
  assert.equal(after('advance'), AT_REST);
  assert.equal(after('unknown'), AT_REST);
});

test('the traffic of an application in words', () => {
  assert.equal(trafficOf('node-1', ['node-2', 'node-3']), 'writes to node-1, reads from the replicas');
  assert.equal(trafficOf('node-1', ['node-3']), 'writes to node-1, reads from node-3');
  assert.equal(trafficOf(null, ['node-3']), 'writes paused, reads from node-3');
});
