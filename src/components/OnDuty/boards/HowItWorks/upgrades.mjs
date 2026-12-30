import { AT_REST, primary, reducerFor, replicaOf, trafficOf } from './story.mjs';

// A minor upgrade, as described in the documentation. Its plan has more steps per node; the
// order, and who serves the application meanwhile, are the same.
const steps = [
  { id: 'check', label: 'Check', ms: 1800 },
  { id: 'node-2', label: 'node-2', ms: 2400 },
  { id: 'node-3', label: 'node-3', ms: 2400 },
  { id: 'switchover', label: 'Switch over', ms: 2200 },
  { id: 'node-1', label: 'node-1', ms: 2400 },
];

const NODES = ['node-1', 'node-2', 'node-3'];
const OLD = '18.1';
const NEW = '18.2';

const away = { role: 'upgrading', note: 'Out of traffic, updating' };
const switchingTo = (source) => ({ role: 'waiting', source });

const before = {
  versions: [OLD, OLD, OLD],
  roles: [primary, replicaOf('node-1'), replicaOf('node-1')],
  writesTo: 'node-1',
  readsFrom: ['node-2', 'node-3'],
  summary: `${NEW} is out, and all three nodes still run ${OLD}.`,
};

// `versions` and `roles` are in the order of NODES.
const MOMENTS = {
  check: { ...before, summary: 'First a look at replication, lag and long transactions.' },
  'node-2': {
    versions: [OLD, NEW, OLD],
    roles: [primary, away, replicaOf('node-1')],
    writesTo: 'node-1',
    readsFrom: ['node-3'],
    summary: `node-2 steps aside and gets ${NEW}. The others keep working.`,
  },
  'node-3': {
    versions: [OLD, NEW, NEW],
    roles: [primary, replicaOf('node-1'), away],
    writesTo: 'node-1',
    readsFrom: ['node-2'],
    summary: 'node-2 is back at work. node-3 is next.',
  },
  switchover: {
    versions: [OLD, NEW, NEW],
    roles: [switchingTo('node-2'), primary, switchingTo('node-2')],
    writesTo: null,
    readsFrom: ['node-3'],
    summary: 'node-2 takes over from node-1. Writes pause for a few seconds.',
  },
  'node-1': {
    versions: [NEW, NEW, NEW],
    roles: [away, primary, replicaOf('node-2')],
    writesTo: 'node-2',
    readsFrom: ['node-3'],
    summary: 'Your app writes to node-2 now, so node-1 can go last.',
  },
};

const after = {
  versions: [NEW, NEW, NEW],
  roles: [replicaOf('node-2'), primary, replicaOf('node-2')],
  writesTo: 'node-2',
  readsFrom: ['node-1', 'node-3'],
  summary: `All on ${NEW}. Reads never stopped, writes paused for seconds.`,
};

function describe({ step, isFresh }) {
  const { versions, roles, writesTo, readsFrom, summary } = MOMENTS[steps[step]?.id] ?? (isFresh ? before : after);
  const scene = {
    drawing: {
      nodes: NODES.map((name, index) => ({ name, version: versions[index], isNew: versions[index] === NEW, ...roles[index] })),
      writesTo,
      readsFrom,
      app: trafficOf(writesTo, readsFrom),
    },
    summary,
  };

  // The last node gets what is left on the tray.
  if (step !== null) {
    return { ...scene, action: { label: 'Upgrading…' }, cue: { line: 'One at a time.', isTrayEmpty: step === steps.length - 1 } };
  }
  return isFresh
    ? { ...scene, action: { type: 'start', label: `Upgrade to ${NEW}` }, cue: {} }
    : { ...scene, action: { type: 'start', label: 'Run it again' }, cue: { line: 'Boring. Just the way I like it.', isTrayEmpty: true } };
}

export const upgrades = {
  lead: 'Replicas first, the primary last. One\u00a0at\u00a0a\u00a0time.',
  guide: { label: 'Read about upgrades', to: '/docs/management/upgrades#minor-upgrade' },
  stepsLabel: 'What happens in an upgrade',
  steps,
  initialState: AT_REST,
  nextState: reducerFor(steps),
  describe,
};
