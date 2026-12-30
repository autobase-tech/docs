// The failover shown in "How it works", as plain data. The order of events follows
// the architecture page of the documentation. The pace does not: in a real cluster
// it depends on the Patroni settings.
export const STEPS = [
  { id: 'detect', label: 'Detect', ms: 1500 },
  { id: 'elect', label: 'Elect', ms: 1500 },
  { id: 'promote', label: 'Promote', ms: 1300 },
  { id: 'reconnect', label: 'Reconnect', ms: 1500 },
  { id: 'rejoin', label: 'Rejoin', ms: 1500 },
];

export const NODES = ['node-1', 'node-2', 'node-3'];

// `order` lists the primary, the replica that takes over next and the other
// replica. `step` is an index in STEPS, or null while nothing is wrong. `failovers`
// counts the ones since the board was opened.
export const HEALTHY_CLUSTER = { order: NODES, step: null, failovers: 0 };

function recover({ order: [failed, winner, other], failovers }) {
  return { order: [winner, other, failed], step: null, failovers: failovers + 1 };
}

export function nextState(state, action) {
  const isFailingOver = state.step !== null;

  if (action === 'fail') return isFailingOver ? state : { ...state, step: 0 };
  if (action === 'settle') return { ...(isFailingOver ? recover(state) : state), failovers: 0 };
  if (!isFailingOver) return state;
  return state.step < STEPS.length - 1 ? { ...state, step: state.step + 1 } : recover(state);
}

// Who does what right now: the role of every node, where the application is
// connected (null while it waits) and which node each replica follows, or is about
// to follow, as its source.
export function describeCluster({ order: [primary, winner, other], step, failovers }) {
  const replica = (source) => ({ role: 'replica', source });

  switch (STEPS[step]?.id) {
    case 'detect':
      return {
        nodes: { [primary]: { role: 'down' }, [winner]: { role: 'waiting' }, [other]: { role: 'waiting' } },
        appTarget: null,
        summary: `${primary} stopped responding. Its leader lock is running out.`,
      };
    case 'elect':
      return {
        nodes: { [primary]: { role: 'down' }, [winner]: { role: 'candidate' }, [other]: { role: 'candidate' } },
        appTarget: null,
        summary: `The lock expired. ${winner} and ${other} race for it.`,
      };
    case 'promote':
      return {
        nodes: { [primary]: { role: 'down' }, [winner]: { role: 'primary' }, [other]: { role: 'waiting', source: winner } },
        appTarget: null,
        summary: `${winner} got the lock and promotes itself to primary.`,
      };
    case 'reconnect':
      return {
        nodes: { [primary]: { role: 'down' }, [winner]: { role: 'primary' }, [other]: replica(winner) },
        appTarget: winner,
        summary: `Your app reconnects and writes again. ${other} follows ${winner}.`,
      };
    case 'rejoin':
      return {
        nodes: { [primary]: replica(winner), [winner]: { role: 'primary' }, [other]: replica(winner) },
        appTarget: winner,
        summary: `${primary} is back and rejoins as a replica.`,
      };
    default:
      return {
        nodes: { [primary]: { role: 'primary' }, [winner]: replica(primary), [other]: replica(primary) },
        appTarget: primary,
        summary: failovers === 0
          ? `All quiet. Every change on ${primary} streams to both replicas.`
          : `Recovered. ${primary} is the primary now, and nobody was woken up.`,
      };
  }
}
