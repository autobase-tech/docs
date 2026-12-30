import { SIGNATURE_LINE } from '../../lines.mjs';
import { AT_REST, reducerFor } from './story.mjs';

// One day in seconds. The backups follow the default schedule of a working day.
const at = (hours, minutes = 0, seconds = 0) => (hours * 60 + minutes) * 60 + seconds;
const BACKUP_TAKES = at(0, 5);
export const BACKUPS = [at(4), at(8), at(12), at(16)];
export const DROPPED_AT = at(17, 42, 17);

// Any moment between the first backup of the day and the mistake can be restored.
export const FIRST_MOMENT = BACKUPS[0] + BACKUP_TAKES;
export const LAST_MOMENT = DROPPED_AT - 1;
const inRange = (moment) => Math.min(Math.max(moment, FIRST_MOMENT), LAST_MOMENT);

// The last backup that was complete by then. The changes made since are replayed on top of it.
export const backupBefore = (moment) => BACKUPS.filter((start) => start + BACKUP_TAKES <= moment).pop();

const pad = (number) => String(number).padStart(2, '0');
export const toHours = (moment) => `${pad(Math.floor(moment / 3600))}:${pad(Math.floor(moment / 60) % 60)}`;
export const toSeconds = (moment) => `${toHours(moment)}:${pad(moment % 60)}`;

// A restore does this to the whole cluster, so the application has to wait.
const steps = [
  { id: 'stop', label: 'Stop', ms: 1800 },
  { id: 'load', label: 'Load backup', ms: 2400 },
  { id: 'replay', label: 'Replay changes', ms: 2600 },
  { id: 'start', label: 'Start', ms: 1800 },
];

const AT_WORK = { ...AT_REST, isDropped: false, target: LAST_MOMENT };
const run = reducerFor(steps);

// Two actions of its own: `drop` the table and `pick` the moment to go back to. `start`
// is the restore.
function nextState(state, action) {
  const isRunning = state.step !== null;

  switch (action.type) {
    case 'drop':
      return state.isDropped ? state : { ...AT_WORK, isDropped: true };
    case 'pick':
      return state.isDropped && !isRunning ? { ...state, target: inRange(action.target) } : state;
    case 'start':
      return state.isDropped ? run(state, action) : state;
    case 'settle':
      return AT_WORK;
    default: {
      const next = run(state, action);
      return isRunning && next.step === null ? { ...next, isDropped: false } : next;
    }
  }
}

const TABLES = ['customers', 'orders', 'payments'];
const DROPPED = 'orders';
const tablesWith = (stateOf) => TABLES.map((name) => ({ name, state: stateOf(name) }));

function momentOf(id, { isDropped, isFresh, target }) {
  const time = toSeconds(target);
  const backup = toHours(backupBefore(target));
  const isLastMoment = target === LAST_MOMENT;
  const offline = tablesWith((name) => (name === DROPPED ? 'gone' : 'offline'));

  switch (id) {
    case 'stop':
      return { tables: offline, app: 'waiting for the database', summary: `The cluster is offline while its data goes back to ${time}.` };
    case 'load':
      return { tables: offline, app: 'waiting for the database', summary: `The ${backup} backup goes in first.` };
    case 'replay':
      return { tables: offline, app: 'waiting for the database', summary: `Then every change from ${backup} to ${time}.` };
    case 'start':
      return { tables: tablesWith(() => 'back'), app: 'reconnecting', summary: 'Everything is in place again. The cluster starts.' };
    default:
  }

  if (isDropped) {
    return {
      tables: tablesWith((name) => (name === DROPPED ? 'gone' : 'here')),
      app: `relation "${DROPPED}" does not exist`,
      summary: isLastMoment
        ? 'Gone on every node at once. Pick a moment before that.'
        : 'Any second will do. Changes made after it are lost.',
    };
  }

  const tables = tablesWith(() => 'here');
  if (isFresh) return { tables, app: 'reads and writes', summary: 'All quiet. Every change is on its way to the backup storage.' };
  return {
    tables,
    app: 'reads and writes',
    summary: isLastMoment
      ? `The table is back, with every order up to ${time}.`
      : `Everything is as it was at ${time}. Later changes are gone.`,
  };
}

function describe(state) {
  const { step, isFresh, isDropped, target } = state;
  const id = steps[step]?.id;
  const { tables, app, summary } = momentOf(id, state);
  const scene = {
    drawing: { tables, app, isAppWaiting: isDropped, target: isDropped ? target : null, phase: id ?? (isDropped ? 'pick' : 'rest') },
    summary,
  };

  if (step !== null) {
    return { ...scene, action: { label: 'Restoring…' }, cue: { mood: 'alert', line: 'Hold on.', isTrayEmpty: id === 'start' } };
  }
  if (isDropped) {
    return {
      ...scene,
      action: { type: 'start', label: `Restore to ${toSeconds(target)}` },
      cue: { mood: 'alert', status: 'Incident in progress. Your call.', line: 'Got it.' },
    };
  }
  // The visitor started the restore, so it does not count as an incident that needed nobody.
  return {
    ...scene,
    action: { type: 'drop', label: `Drop the ${DROPPED} table` },
    cue: isFresh
      ? { isTrayEmpty: true }
      : { mood: 'handled', line: target === LAST_MOMENT ? SIGNATURE_LINE : 'You picked the time.', isTrayEmpty: true },
  };
}

export const backups = {
  lead: 'A backup every four hours, and every change in between.',
  guide: { label: 'Read about recovery', to: '/docs/management/restore#point-in-time' },
  stepsLabel: 'What happens in a restore',
  steps,
  initialState: AT_WORK,
  nextState,
  describe,
};
