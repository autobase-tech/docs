import assert from 'node:assert/strict';
import test from 'node:test';
import { backupBefore, backups, DROPPED_AT, FIRST_MOMENT, LAST_MOMENT, toHours, toSeconds } from './backups.mjs';
import { play } from './play.mjs';

const { initialState, nextState, describe } = backups;
const act = (state, ...actions) => actions.reduce(nextState, state);
const drop = { type: 'drop' };
const pick = (target) => ({ type: 'pick', target });
const dropped = act(initialState, drop);
const tables = ({ drawing }) => drawing.tables.map(({ state }) => state);
const at = (time) => time.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);

test('a dropped table is gone until the restore ends', () => {
  assert.deepEqual(tables(describe(initialState)), ['here', 'here', 'here']);
  assert.deepEqual(tables(describe(dropped)), ['here', 'gone', 'here']);
  const { end, moments } = play(backups, dropped);
  assert.deepEqual(moments.map((moment) => moment.drawing.phase), ['stop', 'load', 'replay', 'start', 'rest']);
  assert.deepEqual(tables(moments.at(-1)), ['here', 'here', 'here']);
  assert.equal(end.isDropped, false);
});

test('the restore offers the last second before the mistake', () => {
  assert.equal(toSeconds(DROPPED_AT), '17:42:17');
  assert.equal(describe(dropped).drawing.target, LAST_MOMENT);
  assert.deepEqual(describe(dropped).action, { type: 'start', label: 'Restore to 17:42:16' });
});

test('any moment between the first backup and the mistake can be picked', () => {
  assert.equal(act(dropped, pick(at('14:21:37'))).target, at('14:21:37'));
  assert.equal(act(dropped, pick(0)).target, FIRST_MOMENT);
  assert.equal(act(dropped, pick(DROPPED_AT + 60)).target, LAST_MOMENT);
  assert.equal(act(initialState, pick(at('14:21:37'))), initialState, 'not before the table is gone');
  const restoring = act(dropped, { type: 'start' });
  assert.equal(act(restoring, pick(at('14:21:37'))), restoring, 'not during the restore');
});

test('the restore starts from the last backup that was complete by then', () => {
  const backupFor = (time) => toHours(backupBefore(at(time)));
  assert.equal(backupFor('17:42:16'), '16:00');
  assert.equal(backupFor('16:05:00'), '16:00');
  assert.equal(backupFor('16:04:59'), '12:00');
  assert.equal(toHours(backupBefore(FIRST_MOMENT)), '04:00');
});

test('an earlier moment costs the later changes, and the board says so', () => {
  const early = act(dropped, pick(at('14:21:37')));
  assert.match(describe(early).summary, /lost/);
  assert.match(describe(play(backups, early).end).summary, /14:21:37\. Later changes are gone/);
  assert.match(describe(play(backups, dropped).end).summary, /up to 17:42:16/);
});

test('nothing can be restored before something is lost', () => {
  assert.equal(act(initialState, { type: 'start' }), initialState);
});

test('the lamp is on until the restore ends, and no incident is counted', () => {
  assert.equal(describe(dropped).cue.mood, 'alert');
  assert.match(describe(dropped).cue.status, /Your call/);
  const { moments } = play(backups, dropped);
  assert.deepEqual(moments.map(({ cue }) => cue.mood), ['alert', 'alert', 'alert', 'alert', 'handled']);
  for (const { cue } of moments) assert.equal(cue.incidents ?? cue.status, undefined);
});

test('the tray holds the table from the drop until the cluster starts again', () => {
  assert.equal(describe(initialState).cue.isTrayEmpty, true);
  assert.equal(describe(dropped).cue.isTrayEmpty, undefined);
  assert.deepEqual(play(backups, dropped).moments.map(({ cue }) => cue.isTrayEmpty), [false, false, false, true, true]);
});

test('a tab that was left is as good as new', () => {
  for (const state of [dropped, act(dropped, { type: 'start' }), play(backups, dropped).end]) {
    assert.equal(act(state, { type: 'settle' }), initialState);
  }
});
