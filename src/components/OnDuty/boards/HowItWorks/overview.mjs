import { AT_REST } from './story.mjs';

// AB-1 brings some databases on the tray, and the visitor puts them into an infrastructure
// that is still empty, one by one. After each of them Autobase looks after what is there.
// This goes on until the visitor asks for the next one.
const tasks = [
  { id: 'create', does: 'creates' },
  { id: 'maintain', does: 'maintains' },
  { id: 'scale', does: 'scales' },
  { id: 'monitor', does: 'monitors' },
];

const TRIO = ['primary', 'replica', 'replica'];

// A replica takes over from the primary.
function switchOver(nodes) {
  const [from, to] = [nodes.indexOf('primary'), nodes.indexOf('replica')];
  return nodes.map((node, index) => ({ [from]: 'replica', [to]: 'primary' }[index] ?? node));
}
const replaceFirst = (nodes, node, other) => nodes.map((it, index) => (index === nodes.indexOf(node) ? other : it));

// What happens to the nodes of a database: meanwhile, and from then on.
const same = (nodes) => nodes;
const EVENTS = {
  create: { ms: 2600, meanwhile: () => TRIO.map(() => 'copying'), then: () => TRIO },
  // A backup reads from a replica, so the primary is not disturbed.
  backup: { ms: 2600, meanwhile: (nodes) => replaceFirst(nodes, 'replica', 'saving'), then: same },
  heal: { ms: 3000, meanwhile: (nodes) => switchOver(nodes).map((node, index) => (nodes[index] === 'primary' ? 'down' : node)), then: switchOver },
  upgrade: { ms: 3200, meanwhile: same, then: switchOver },
  scale: { ms: 2600, meanwhile: (nodes) => [...nodes, 'copying'], then: (nodes) => [...nodes, 'replica'] },
  watch: { ms: 2600, meanwhile: same, then: same },
};

// One entry for each database on the tray, with what follows. Something without a `target`
// is for all of them.
const STORY = [
  {
    name: 'shop',
    summary: 'A primary and two replicas, in about 15 minutes.',
    duties: [
      { id: 'maintain', event: 'backup', target: 'shop', summary: 'Backups, repairs and upgrades are taken care of.' },
      { id: 'scale', event: 'scale', target: 'shop', summary: 'You want more room for reads. shop\u00a0gets another replica.' },
      { id: 'monitor', event: 'watch', summary: 'Every node reports back, day and night.' },
    ],
  },
  {
    name: 'billing',
    summary: 'One more, set up just like the first.',
    duties: [{ id: 'maintain', event: 'heal', target: 'shop', summary: 'Meanwhile shop loses its primary. A\u00a0replica takes over.' }],
  },
  {
    name: 'auth',
    summary: 'The third one. Still one console.',
    duties: [{ id: 'maintain', event: 'upgrade', target: 'billing', summary: 'You pick the hour. billing\u00a0moves to 18.2, node by node.' }],
  },
  {
    name: 'search',
    summary: 'The fourth one. You are getting used to this.',
    duties: [{ id: 'maintain', event: 'backup', summary: 'All four back up to your own storage.' }],
  },
  {
    name: 'orders',
    summary: 'The fifth one. No new hire needed.',
    duties: [{ id: 'scale', event: 'scale', target: 'auth', summary: 'auth gets busy. One more replica for its reads.' }],
  },
  {
    name: 'analytics',
    summary: 'The last one on the tray.',
    duties: [{ id: 'monitor', event: 'watch', summary: 'Six databases report to one console.' }],
  },
];

const steps = STORY.flatMap(({ name, summary, duties }) => [{ id: 'create', event: 'create', target: name, summary }, ...duties])
  .map((step) => ({ ...step, ms: EVENTS[step.event].ms }));
const isCreating = ({ step }) => steps[step]?.id === 'create';

// `clusters` are the databases that have left the tray, as they were before the current step.
const EMPTY = { ...AT_REST, clusters: [] };

const change = (clusters, { event, target }, when) => (event === 'create'
  ? [...clusters, { name: target, nodes: EVENTS.create[when]() }]
  : clusters.map((cluster) => (target && target !== cluster.name ? cluster : { ...cluster, nodes: EVENTS[event][when](cluster.nodes) })));

// The current step comes to its end, also when the visitor does not wait for it.
function finish(state) {
  const step = steps[state.step];
  if (!step) return state;
  return {
    ...state,
    step: null,
    isFresh: false,
    clusters: change(state.clusters, step, 'then'),
    runs: state.runs + (step.event === 'heal' ? 1 : 0),
  };
}

// `runs` counts the incidents here.
function nextState(state, { type }) {
  const { step } = state;

  switch (type) {
    case 'start': {
      if (isCreating(state)) return state;
      const finished = finish(state);
      const next = STORY[finished.clusters.length];
      return next ? { ...finished, step: steps.findIndex(({ id, target }) => id === 'create' && target === next.name) } : finished;
    }
    case 'advance': {
      if (step === null) return state;
      const isLast = !steps[step + 1] || steps[step + 1].id === 'create';
      return { ...finish(state), step: isLast ? null : step + 1 };
    }
    case 'settle':
      return state.isFresh && step === null ? state : { ...EMPTY, runs: finish(state).runs };
    default:
      return state;
  }
}

const countOf = (number) => `${number} database${number === 1 ? '' : 's'}`;

function describe(state) {
  const { step, isFresh, runs } = state;
  const current = steps[step];
  const clusters = current ? change(state.clusters, current, 'meanwhile') : state.clusters;
  const left = STORY.length - clusters.length;

  const scene = {
    drawing: {
      tasks,
      task: current?.id ?? null,
      event: current?.event ?? null,
      target: current?.target ?? null,
      clusters: STORY.map((_, place) => clusters[place] ?? null),
    },
    action: left > 0 ? { type: 'start', label: clusters.length ? 'Create another' : 'Create database' } : { type: 'settle', label: 'Start over' },
  };
  const cue = { incidents: runs, itemsLeft: left };

  if (isCreating(state)) {
    return { ...scene, summary: current.summary, action: { label: `Creating ${current.target}…` }, cue: { ...cue, line: 'There you go.' } };
  }
  if (current) {
    const isAlert = current.event === 'heal';
    return { ...scene, summary: current.summary, cue: { ...cue, mood: isAlert ? 'alert' : undefined, line: isAlert ? 'Noticed.' : 'On it.' } };
  }
  if (isFresh) return { ...scene, summary: 'Nothing here yet. Start with one.', cue };
  return left > 0
    ? { ...scene, summary: `${countOf(clusters.length)}. All quiet.`, cue: { ...cue, line: 'Next?' } }
    : { ...scene, summary: `${countOf(clusters.length)}, one console, your\u00a0servers.`, cue: { ...cue, line: 'Boring. I could do this all day.' } };
}

export const overview = {
  lead: 'One console for all your PostgreSQL databases, on servers you own.',
  guide: { label: 'See the console', to: '/platform' },
  steps,
  initialState: EMPTY,
  nextState,
  describe,
};
