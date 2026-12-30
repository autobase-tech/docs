import { AT_REST, primary, reducerFor, replicaOf, trafficOf } from './story.mjs';

const steps = [
  { id: 'server', label: 'Server', ms: 2200 },
  { id: 'install', label: 'Install', ms: 2200 },
  { id: 'copy', label: 'Copy', ms: 2800 },
  { id: 'stream', label: 'Stream', ms: 2000 },
  { id: 'reads', label: 'Serve reads', ms: 1800 },
];

const SOURCE = 'node-1';
const REPLICAS = ['node-2', 'node-3'];
const ADDED = 'node-4';

// Only the new node changes. The rest of the cluster keeps working as before.
const before = {
  added: { role: 'slot', note: 'Room for one more' },
  summary: 'More users, more reads. Two replicas share them.',
};

const MOMENTS = {
  server: {
    added: { role: 'server', note: 'A new server' },
    summary: 'A new server in your cloud account, or one of your own machines.',
  },
  install: {
    added: { role: 'installed', note: 'Installing PostgreSQL' },
    summary: 'The same PostgreSQL, with the settings of the other nodes.',
  },
  copy: {
    added: { role: 'copying', note: 'Copying the data', source: SOURCE },
    summary: `${ADDED} gets its copy of the data. Your app keeps working.`,
  },
  stream: {
    added: replicaOf(SOURCE),
    summary: `From now on, every change streams to ${ADDED} too.`,
  },
  reads: {
    added: replicaOf(SOURCE),
    isServing: true,
    summary: `${ADDED} takes its share of the reads.`,
  },
};

const after = { ...MOMENTS.reads, summary: 'Three replicas share the reads now, and nothing had to stop.' };

function describe({ step, isFresh }) {
  const { added, isServing, summary } = MOMENTS[steps[step]?.id] ?? (isFresh ? before : after);
  const readsFrom = isServing ? [...REPLICAS, ADDED] : REPLICAS;
  const scene = {
    drawing: {
      nodes: [
        { name: SOURCE, ...primary },
        ...REPLICAS.map((name) => ({ name, ...replicaOf(SOURCE) })),
        { name: ADDED, ...added },
      ],
      writesTo: SOURCE,
      readsFrom,
      app: trafficOf(SOURCE, readsFrom),
    },
    summary,
  };

  // The spare on the tray is the new node.
  if (step !== null) return { ...scene, action: { label: `Adding ${ADDED}…` }, cue: { line: 'Make yourself at home.', isTrayEmpty: true } };
  return isFresh
    ? { ...scene, action: { type: 'start', label: 'Add a replica' }, cue: {} }
    : { ...scene, action: { type: 'start', label: 'Run it again' }, cue: { line: 'More where that came from.', isTrayEmpty: true } };
}

export const scaling = {
  lead: 'A new server, a copy of the data, and more room for reads.',
  guide: { label: 'Read about scaling', to: '/docs/management/cluster-scaling' },
  stepsLabel: 'What happens when a replica is added',
  steps,
  initialState: AT_REST,
  nextState: reducerFor(steps),
  describe,
};
