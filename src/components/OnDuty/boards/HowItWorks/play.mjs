// For the tests: every moment of a run, from the start to the rest after it.
export function play({ nextState, describe }, state) {
  const states = [nextState(state, { type: 'start' })];
  while (states.at(-1).step !== null) states.push(nextState(states.at(-1), { type: 'advance' }));
  return { end: states.at(-1), moments: states.map(describe) };
}

export const nodeOf = ({ drawing: { nodes } }, name) => nodes.find((node) => node.name === name);
export const namesOf = ({ drawing: { nodes } }, role) => nodes.filter((node) => node.role === role).map(({ name }) => name);
