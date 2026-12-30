import assert from 'node:assert/strict';
import test from 'node:test';
import { overview } from './overview.mjs';
import { play } from './play.mjs';

const { initialState, nextState, describe, steps } = overview;
const rest = describe(initialState);
const TOTAL = rest.drawing.clusters.length;

// The visitor waits every time until AB-1 is done.
const runs = [];
for (let state = initialState; runs.length < TOTAL; state = runs.at(-1).end) runs.push(play(overview, state));
const moments = runs.flatMap((run) => run.moments);
const { end } = runs.at(-1);

// The visitor does not wait, but asks for the next one as soon as possible.
const act = (state, ...types) => types.reduce((it, type) => nextState(it, { type }), state);
let hurried = initialState;
for (let count = 0; count < TOTAL; count += 1) hurried = act(hurried, 'start', 'advance');

const built = ({ drawing: { clusters } }) => clusters.filter(Boolean);
const nodesOf = (moment, name) => built(moment).find((cluster) => cluster.name === name)?.nodes;
const count = (list, item) => list.filter((other) => other === item).length;

test('every database goes from the tray to the infrastructure', () => {
  assert.equal(built(rest).length, 0);
  assert.equal(rest.cue.itemsLeft, TOTAL);
  assert.equal(rest.action.label, 'Create database');
  assert.deepEqual(runs.map((run) => run.moments.length), [4, 2, 2, 2, 2, 2].map((length) => length + 1));
  assert.deepEqual(runs.map((run) => built(describe(run.end)).length), [1, 2, 3, 4, 5, 6]);
  for (const moment of moments) assert.equal(built(moment).length + moment.cue.itemsLeft, TOTAL);
});

test('the first run shows every task, in the order of the console', () => {
  assert.deepEqual(runs[0].moments.map(({ drawing }) => drawing.task), [...rest.drawing.tasks.map(({ id }) => id), null]);
});

test('what happens, happens to a database that is there', () => {
  for (const moment of moments) {
    const { task, target } = moment.drawing;
    if (target !== null) assert.ok(nodesOf(moment, target), target);
    if (task === 'create') assert.deepEqual(nodesOf(moment, target), ['copying', 'copying', 'copying']);
    for (const { nodes } of built(moment)) assert.equal(count(nodes, 'primary'), nodes.every((node) => node === 'copying') ? 0 : 1);
  }
});

test('the next database does not have to wait for the other tasks', () => {
  const creating = act(initialState, 'start');
  assert.equal(describe(creating).action.type, undefined);
  assert.equal(act(creating, 'start'), creating);

  const maintaining = act(creating, 'advance');
  assert.equal(describe(maintaining).action.label, 'Create another');
  assert.equal(describe(act(maintaining, 'start')).drawing.target, 'billing');
  assert.equal(built(describe(hurried)).length, TOTAL);
  // Nobody waited for the third replica, so it is not there.
  assert.equal(nodesOf(describe(hurried), 'shop').length, 3);
});

test('what happened to a database stays that way', () => {
  assert.deepEqual(nodesOf(describe(end), 'shop'), ['replica', 'primary', 'replica', 'replica']);
  assert.deepEqual(nodesOf(describe(end), 'billing'), ['replica', 'primary', 'replica']);
  assert.deepEqual(nodesOf(describe(end), 'auth'), ['primary', 'replica', 'replica', 'replica']);
});

test('a backup reads from one replica of every database it is for', () => {
  const all = moments.find(({ drawing: { event, target } }) => event === 'backup' && target === null);
  assert.equal(built(all).length, 4);
  for (const { nodes } of built(all)) assert.equal(count(nodes, 'saving'), 1);
});

test('one incident, and it is counted even if nobody watches the end', () => {
  assert.equal(moments.filter(({ cue }) => cue.mood === 'alert').length, 1);
  assert.equal(describe(end).cue.incidents, 1);
  const healing = act(runs[0].end, 'start', 'advance');
  assert.equal(describe(healing).drawing.event, 'heal');
  assert.equal(describe(act(healing, 'settle')).cue.incidents, 1);
});

test('at the end the visitor can start over, with a full tray', () => {
  const { action } = describe(end);
  assert.equal(action.label, 'Start over');
  const again = describe(nextState(end, action));
  assert.deepEqual(again.drawing, rest.drawing);
  assert.equal(again.cue.itemsLeft, TOTAL);
  assert.equal(act(initialState, 'settle'), initialState);
  assert.ok(steps.every(({ ms }) => ms > 0));
});
