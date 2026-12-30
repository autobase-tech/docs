import React, { useEffect, useReducer } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { RECOVERY_LINE } from '../content';
import { DEMO_URL } from '../../Site/links';
import ExternalArrow from '../../Site/ExternalArrow';
import Machine from './Machine';
import { describeCluster, HEALTHY_CLUSTER, nextState, NODES, STEPS } from './failover.mjs';
import shared from './shared.module.css';
import styles from './HowItWorks.module.css';

// The lines use a 6-unit wide grid with a node in the middle of each third. They
// stretch with the board, so they need no measuring.
const columnOf = (node) => NODES.indexOf(node) * 2 + 1;
const routeTo = (node) => `M3 0V5H${columnOf(node)}V10`;
const streamBetween = (source, node) => `M${columnOf(source)} 0V10H${columnOf(node)}V0`;

// A narrow column breaks the line before the name of the node and nowhere else.
const Following = ({ verb, source }) => (
  <><span className={shared.nowrap}>{verb}</span> <span className={shared.nowrap}>{source}</span></>
);

// "node-1" stays in one piece at the end of a line.
const keepNames = (text) => text.replace(/node-/g, 'node-\u2060');

const roles = {
  primary: () => 'Primary',
  replica: ({ source }) => <Following verb="Replica of" source={source} />,
  waiting: ({ source }) => (source ? <Following verb="Switching to" source={source} /> : 'Waiting for a primary'),
  candidate: () => 'Racing for the lock',
  down: () => 'Down',
};

export default function HowItWorks({ isOpen, incidents }) {
  const [state, dispatch] = useReducer(nextState, HEALTHY_CLUSTER);
  const { step, order, failovers } = state;
  const { nodes, appTarget, summary } = describeCluster(state);
  const isFailingOver = step !== null;
  const isQuiet = !isFailingOver && failovers === 0;
  const newPrimary = NODES.find((name) => nodes[name].role === 'primary');
  const replicas = NODES.filter((name) => nodes[name].role === 'replica');
  const streaming = replicas.flatMap((name) => [name, nodes[name].source]);

  useEffect(() => {
    if (!isOpen || step === null) return undefined;
    const timer = window.setTimeout(() => {
      dispatch('advance');
      if (step === STEPS.length - 1) incidents.onRecovery();
    }, STEPS[step].ms);
    return () => window.clearTimeout(timer);
  }, [isOpen, step, incidents]);

  // If the board closes halfway, AB-1 finishes the job without an audience. The board
  // itself catches up when it opens again, so nothing jumps while it sinks.
  useEffect(() => {
    if (isOpen) dispatch('settle');
  }, [isOpen]);
  useEffect(() => {
    if (!isOpen) incidents.onReset();
  }, [isOpen, incidents]);

  const pullThePlug = () => {
    if (isFailingOver) return;
    dispatch('fail');
    incidents.onFailure();
  };

  return (
    <>
      <p className={shared.lead}>
        If the primary dies, a replica takes over and your app reconnects.
      </p>

      <div className={styles.cluster}>
        <p className={styles.app} data-waiting={appTarget === null || undefined}>
          <strong>Your app</strong>
          <span>
            {appTarget !== null && `writes to ${appTarget}`}
            {appTarget === null && (newPrimary ? `reconnecting to ${newPrimary}` : 'waiting for a primary')}
          </span>
        </p>

        <svg className={styles.lines} viewBox="0 0 6 10" preserveAspectRatio="none" aria-hidden="true">
          {NODES.map((node) => <path key={node} className={styles.idle} d={routeTo(node)} />)}
          {appTarget !== null && (
            <g key={appTarget} className={styles.route}>
              <path d={routeTo(appTarget)} />
              <path className={styles.packets} d={routeTo(appTarget)} />
            </g>
          )}
        </svg>

        <ul className={styles.nodes}>
          {NODES.map((name) => (
            <li
              key={name}
              className={styles.node}
              data-role={nodes[name].role}
              data-serving={appTarget === name || undefined}
            >
              <Machine state={nodes[name].role} />
              <strong>{name}</strong>
              <span className={styles.role}>{roles[nodes[name].role](nodes[name])}</span>
            </li>
          ))}
        </ul>

        <div className={styles.streams}>
          <svg className={styles.lines} viewBox="0 0 6 10" preserveAspectRatio="none" aria-hidden="true">
            {replicas.map((node) => (
              <g key={`${nodes[node].source}-${node}`} className={styles.stream}>
                <path d={streamBetween(nodes[node].source, node)} />
                <path className={styles.packets} d={streamBetween(nodes[node].source, node)} />
              </g>
            ))}
          </svg>
          <p
            className={styles.streamLabel}
            data-side={streaming.includes(NODES[2]) ? 'right' : 'left'}
            data-stopped={streaming.length === 0 || undefined}
          >
            Streaming replication
          </p>
        </div>
      </div>

      <div className={styles.controls}>
        <button type="button" className={shared.action} aria-disabled={isFailingOver} onClick={pullThePlug}>
          {isFailingOver ? 'Failing over…' : `Pull the plug on ${order[0]}`}
        </button>
        <p role="status">
          {keepNames(summary)}
          {failovers > 0 && !isFailingOver && <span className={styles.quote}> “{RECOVERY_LINE}”</span>}
        </p>
      </div>

      <ol className={styles.steps} data-quiet={isQuiet || undefined} aria-label="What happens in a failover">
        {STEPS.map(({ id, label, ms }, index) => (
          <li
            key={id}
            style={{ '--step': `${ms}ms` }}
            data-state={(isFailingOver ? index < step : failovers > 0) ? 'done' : undefined}
            aria-current={index === step ? 'step' : undefined}
          >
            {label}
          </li>
        ))}
      </ol>

      <p className={clsx(shared.note, styles.note)}>
        Illustrative simulation, sped up.{' '}
        <a href={DEMO_URL} target="_blank" rel="noopener noreferrer">Open the live demo<ExternalArrow /></a>
        <Link to="/docs/overview/architecture">Read the architecture</Link>
      </p>
    </>
  );
}
