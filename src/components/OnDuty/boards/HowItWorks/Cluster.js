import React from 'react';
import Machine from '../Machine';
import shared from '../shared.module.css';
import Traffic from './Traffic';
import YourApp from './YourApp';
import drawing from './drawing.module.css';
import styles from './Cluster.module.css';

// A narrow column breaks the line before the name of the node and nowhere else.
const Following = ({ verb, source }) => (
  <><span className={shared.nowrap}>{verb}</span> <span className={shared.nowrap}>{source}</span></>
);

const roles = {
  primary: () => 'Primary',
  replica: ({ source }) => <Following verb="Replica of" source={source} />,
  waiting: ({ source }) => (source ? <Following verb="Switching to" source={source} /> : 'Waiting for a primary'),
  candidate: () => 'Racing for the lock',
  down: () => 'Down',
};

// A cluster and the application that uses it. The nodes are drawn from left to right.
// `note` replaces the words for the role of a node.
export default function Cluster({ nodes, writesTo, readsFrom = [], app }) {
  // The lines use a grid with two units for every node, which stands in the middle of them.
  // They stretch with the board, so they need no measuring.
  const width = nodes.length * 2;
  const lines = { className: drawing.lines, viewBox: `0 0 ${width} 10`, preserveAspectRatio: 'none', 'aria-hidden': true };
  const columnOf = (name) => nodes.findIndex((node) => node.name === name) * 2 + 1;
  const routeTo = (name) => `M${width / 2} 0V5H${columnOf(name)}V10`;
  const streamBetween = (source, name) => `M${columnOf(source)} 0V10H${columnOf(name)}V0`;

  const replicas = nodes.filter(({ role }) => role === 'replica');
  const copying = nodes.filter(({ role }) => role === 'copying');
  // The label goes between the last two columns that replication connects.
  const lastColumn = Math.max(3, ...replicas.flatMap(({ name, source }) => [columnOf(name), columnOf(source)]));

  return (
    <div className={drawing.drawing} data-nodes={nodes.length}>
      <YourApp isWaiting={writesTo === null}>{app}</YourApp>

      <svg {...lines}>
        {nodes.map(({ name }) => <path key={name} className={drawing.idle} d={routeTo(name)} />)}
        {readsFrom.map((name) => <Traffic key={name} path={routeTo(name)} />)}
        {writesTo !== null && <Traffic key={`writes-${writesTo}`} path={routeTo(writesTo)} isMain />}
      </svg>

      <ul className={styles.nodes}>
        {nodes.map(({ name, role, source, note, version, isNew }) => (
          <li
            key={name}
            className={styles.node}
            data-role={role}
            data-serving={(name === writesTo && 'writes') || (readsFrom.includes(name) && 'reads') || undefined}
          >
            <Machine state={role} />
            <strong>
              {name}
              {version && <> <span className={styles.version} data-new={isNew || undefined}>{version}</span></>}
            </strong>
            <span className={styles.role}>{note ?? roles[role]({ source })}</span>
          </li>
        ))}
      </ul>

      <div className={styles.streams}>
        <svg {...lines}>
          {[...replicas, ...copying].map(({ name, source }) => (
            <Traffic key={`${source}-${name}`} path={streamBetween(source, name)} />
          ))}
        </svg>
        <p
          className={styles.streamLabel}
          style={{ left: `${((lastColumn - 1) / width) * 100}%` }}
          data-stopped={replicas.length === 0 || undefined}
        >
          Streaming<span> replication</span>
        </p>
      </div>
    </div>
  );
}
