import assert from 'node:assert/strict';
import test from 'node:test';
import { describeCluster, HEALTHY_CLUSTER, nextState, NODES, STEPS } from './failover.mjs';

const roles = (state) => NODES.map((node) => describeCluster(state).nodes[node].role);

function runFailover(state) {
  const seen = [nextState(state, 'fail')];
  while (seen.at(-1).step !== null) seen.push(nextState(seen.at(-1), 'advance'));
  return seen;
}

test('a healthy cluster has one primary that serves the app and both replicas', () => {
  const { nodes, appTarget } = describeCluster(HEALTHY_CLUSTER);
  assert.deepEqual(roles(HEALTHY_CLUSTER), ['primary', 'replica', 'replica']);
  assert.equal(appTarget, 'node-1');
  assert.equal(nodes['node-2'].source, 'node-1');
  assert.equal(nodes['node-3'].source, 'node-1');
});

test('a failover visits every step and ends with a replica in charge', () => {
  const seen = runFailover(HEALTHY_CLUSTER);
  assert.deepEqual(seen.map(({ step }) => step), [...STEPS.keys(), null]);
  assert.deepEqual(seen.map(roles), [
    ['down', 'waiting', 'waiting'],
    ['down', 'candidate', 'candidate'],
    ['down', 'primary', 'waiting'],
    ['down', 'primary', 'replica'],
    ['replica', 'primary', 'replica'],
    ['replica', 'primary', 'replica'],
  ]);
  assert.equal(seen.at(-1).failovers, 1);
});

test('there is never more than one primary, and the app only talks to that one', () => {
  let state = HEALTHY_CLUSTER;
  for (let round = 0; round < NODES.length; round += 1) {
    for (const step of runFailover(state)) {
      const { nodes, appTarget } = describeCluster(step);
      const primaries = NODES.filter((node) => nodes[node].role === 'primary');
      assert.ok(primaries.length <= 1);
      if (appTarget !== null) assert.deepEqual(primaries, [appTarget]);
      state = step;
    }
  }
  assert.equal(state.failovers, NODES.length);
  assert.deepEqual(state.order, NODES, 'after three failovers the first primary is back in charge');
});

test('a second failure is ignored while the first one is handled', () => {
  const failing = nextState(HEALTHY_CLUSTER, 'fail');
  assert.equal(nextState(failing, 'fail'), failing);
});

test('settling finishes a failover at once and leaves a healthy cluster alone', () => {
  const settled = nextState(nextState(HEALTHY_CLUSTER, 'fail'), 'settle');
  assert.deepEqual(roles(settled), ['replica', 'primary', 'replica']);
  assert.equal(settled.step, null);
  assert.deepEqual(nextState(HEALTHY_CLUSTER, 'settle'), HEALTHY_CLUSTER);
});

test('settling after a recovery keeps the new primary and goes back to quiet', () => {
  const recovered = runFailover(HEALTHY_CLUSTER).at(-1);
  const settled = nextState(recovered, 'settle');
  assert.deepEqual(settled.order, recovered.order);
  assert.equal(settled.failovers, 0);
  assert.match(describeCluster(settled).summary, /^All quiet\. Every change on node-2 /);
});
