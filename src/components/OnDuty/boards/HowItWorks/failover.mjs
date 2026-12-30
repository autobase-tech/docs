import { AT_REST, primary, reducerFor, replicaOf } from './story.mjs';

// The order of events follows the architecture page of the documentation. The pace does
// not: in a real cluster it depends on the Patroni settings.
const steps = [
  { id: 'detect', label: 'Detect', ms: 1500 },
  { id: 'elect', label: 'Elect', ms: 1500 },
  { id: 'promote', label: 'Promote', ms: 1300 },
  { id: 'reconnect', label: 'Reconnect', ms: 1500 },
  { id: 'rejoin', label: 'Rejoin', ms: 1500 },
];

const NODES = ['node-1', 'node-2', 'node-3'];

// The role of every node, and where the application writes. `failed` is the primary at the
// start, `winner` the replica that takes over.
function momentOf(id, [failed, winner, other], isFresh) {
  switch (id) {
    case 'detect':
      return {
        roles: { [failed]: { role: 'down' }, [winner]: { role: 'waiting' }, [other]: { role: 'waiting' } },
        app: 'waiting for a primary',
        summary: `${failed} stopped responding. Its leader lock is running out.`,
      };
    case 'elect':
      return {
        roles: { [failed]: { role: 'down' }, [winner]: { role: 'candidate' }, [other]: { role: 'candidate' } },
        app: 'waiting for a primary',
        summary: `The lock expired. ${winner} and ${other} race for it.`,
      };
    case 'promote':
      return {
        roles: { [failed]: { role: 'down' }, [winner]: primary, [other]: { role: 'waiting', source: winner } },
        app: `reconnecting to ${winner}`,
        summary: `${winner} got the lock and promotes itself to primary.`,
      };
    case 'reconnect':
      return {
        roles: { [failed]: { role: 'down' }, [winner]: primary, [other]: replicaOf(winner) },
        writesTo: winner,
        summary: `Your app reconnects and writes again. ${other} follows ${winner}.`,
      };
    case 'rejoin':
      return {
        roles: { [failed]: replicaOf(winner), [winner]: primary, [other]: replicaOf(winner) },
        writesTo: winner,
        summary: `${failed} is back and rejoins as a replica.`,
      };
    default:
      return {
        roles: { [failed]: primary, [winner]: replicaOf(failed), [other]: replicaOf(failed) },
        writesTo: failed,
        summary: isFresh
          ? `All quiet. Every change on ${failed} streams to both replicas.`
          : `Recovered. ${failed} is the primary now, and nobody was woken up.`,
      };
  }
}

function describe({ step, runs, isFresh }) {
  // The failed primary comes back as the last in line.
  const order = NODES.map((_, index) => NODES[(runs + index) % NODES.length]);
  const { roles, writesTo = null, app = `writes to ${writesTo}`, summary } = momentOf(steps[step]?.id, order, isFresh);
  const scene = { drawing: { nodes: NODES.map((name) => ({ name, ...roles[name] })), writesTo, app }, summary };

  if (step !== null) {
    return { ...scene, action: { label: 'Failing over…' }, cue: { mood: 'alert', line: 'Noticed.', incidents: runs + 1 } };
  }
  return {
    ...scene,
    action: { type: 'start', label: `Pull the plug on ${order[0]}` },
    cue: isFresh
      ? { incidents: runs }
      : { mood: 'handled', line: 'Go back to your coffee. I’ve got this.', incidents: runs },
  };
}

export const failover = {
  lead: 'If the primary dies, a replica takes over and your app reconnects.',
  guide: { label: 'Read the architecture', to: '/docs/overview/architecture' },
  stepsLabel: 'What happens in a failover',
  steps,
  initialState: AT_REST,
  nextState: reducerFor(steps),
  describe,
};
