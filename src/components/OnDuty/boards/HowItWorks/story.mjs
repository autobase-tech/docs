// Every tab of "How it works" tells a story that the visitor starts. A story is plain
// data: its steps, each with a length, and `describe`, which says what there is to see at
// any moment: the drawing, a summary, the button and the cue for AB-1. This file has what
// the stories share.

// `step` is an index in the steps, or null at rest. `runs` counts the finished runs.
// `isFresh` is true until the first run after the tab was opened.
export const AT_REST = { step: null, runs: 0, isFresh: true };

// The actions: `start`, `advance` to the next step, and `settle` when nobody can see the
// tab any more. That ends a run at once and makes the tab fresh again.
export const reducerFor = (steps) => (state, { type }) => {
  const isRunning = state.step !== null;
  const finished = { ...state, step: null, runs: state.runs + 1, isFresh: false };

  switch (type) {
    case 'start':
      return isRunning ? state : { ...state, step: 0 };
    case 'advance':
      if (!isRunning) return state;
      return state.step < steps.length - 1 ? { ...state, step: state.step + 1 } : finished;
    case 'settle':
      if (!isRunning && state.isFresh) return state;
      return { ...(isRunning ? finished : state), isFresh: true };
    default:
      return state;
  }
};

export const primary = { role: 'primary' };
export const replicaOf = (source) => ({ role: 'replica', source });

// What an application does that sends its reads to the replicas.
export function trafficOf(writesTo, readsFrom) {
  const writes = writesTo ? `writes to ${writesTo}` : 'writes paused';
  return `${writes}, reads from ${readsFrom.length > 1 ? 'the replicas' : readsFrom[0]}`;
}
