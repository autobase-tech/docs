import React, { Fragment } from 'react';
import clsx from 'clsx';
import { LogoCopy } from '../../../Site/Logo';
import Machine from '../Machine';
import Traffic from './Traffic';
import drawing from './drawing.module.css';
import styles from './Fleet.module.css';

// The databases stand in rows of three, or of two in a narrow column. The lines are drawn
// for both, and the styles show the ones that fit.
const LAYOUTS = [{ id: 'wide', columns: 3 }, { id: 'narrow', columns: 2 }];

// The grid of the lines: twelve units, which both kinds of rows divide evenly.
const WIDTH = 12;
const middleOf = (column, columns) => ((column + 0.5) * WIDTH) / columns;

const FREE = ['slot', 'slot', 'slot'];

// A console and the databases it looks after, all inside the visitor's own infrastructure.
// `task` is the one of the `tasks` that it is busy with, `event` what exactly happens, and
// `target` the name of the database it is for. Without a target it is for all of them. A
// place in `clusters` that is still free is null.
export default function Fleet({ tasks, task, event, target, clusters }) {
  const taken = clusters.flatMap((cluster, place) => (cluster ? [place] : []));
  const busy = task === null ? [] : taken.filter((place) => target === null || clusters[place].name === target);
  const lines = { preserveAspectRatio: 'none', 'aria-hidden': true };
  // What the nodes report goes up to the console, and everything else comes down from it.
  const isReport = task === 'monitor';

  // The columns with a database in one of the `places`.
  const columnsOf = (places, columns) => [...new Set(places.map((place) => place % columns))];
  const linkTo = (column, columns, isUp) => {
    const x = middleOf(column, columns);
    return isUp ? `M${x} 10V5H${WIDTH / 2}V0` : `M${WIDTH / 2} 0V5H${x}V10`;
  };
  // To a lower row a line goes on behind the databases above, and ends behind that row. The
  // first row is at the top and the last one at the bottom.
  const rowOf = (place, columns) => Math.floor(place / columns);
  const lowestIn = (places, column, columns) => Math.max(...places.filter((place) => place % columns === column).map((place) => rowOf(place, columns)));
  const detourTo = (column, row, columns, isUp) => {
    const [x, y] = [middleOf(column, columns), (row * 10) / rowOf(clusters.length - 1, columns)];
    return isUp ? `M${x} ${y}V0` : `M${x} 0V${y}`;
  };

  return (
    <div className={clsx(drawing.drawing, styles.fleet)} data-event={event ?? undefined}>
      <p className={styles.infrastructure}>Your infrastructure</p>

      <p className={clsx(drawing.app, styles.console)}>
        <strong>
          <svg viewBox="0 0 48 42" aria-hidden="true" focusable="false"><LogoCopy x={0} y={0} width={48} /></svg>
          Autobase
        </strong>{' '}
        <span>
          {tasks.map(({ id, does }, index) => (
            <Fragment key={id}>
              {index > 0 && ' · '}
              <span className={styles.task} data-on={id === task || undefined}>{does}</span>
            </Fragment>
          ))}
        </span>
      </p>

      <svg className={drawing.lines} viewBox={`0 0 ${WIDTH} 10`} {...lines}>
        {LAYOUTS.map(({ id, columns }) => (
          <g key={id} className={styles[id]}>
            {columnsOf(taken, columns).map((column) => <path key={column} className={drawing.idle} d={linkTo(column, columns)} />)}
            {columnsOf(busy, columns).map((column) => <Traffic key={`${event} ${column}`} path={linkTo(column, columns, isReport)} isMain />)}
          </g>
        ))}
      </svg>

      <div className={styles.clusters}>
        <svg className={clsx(drawing.lines, styles.detour)} viewBox={`0 0 ${WIDTH} 10`} {...lines}>
          {LAYOUTS.map(({ id, columns }) => {
            const detours = (places) => columnsOf(places, columns)
              .map((column) => ({ column, row: lowestIn(places, column, columns) }))
              .filter(({ row }) => row > 0);
            return (
              <g key={id} className={styles[id]}>
                {detours(taken).map(({ column, row }) => <path key={column} className={drawing.idle} d={detourTo(column, row, columns)} />)}
                {detours(busy).map(({ column, row }) => <Traffic key={`${event} ${column}`} path={detourTo(column, row, columns, isReport)} isMain />)}
              </g>
            );
          })}
        </svg>
        <ul>
          {clusters.map((cluster, place) => (
            <li key={place} data-target={(busy.includes(place) && target !== null) || undefined} aria-hidden={!cluster || undefined}>
              <span className={styles.nodes}>
                {(cluster?.nodes ?? FREE).map((state, node) => <Machine key={node} state={state} />)}
              </span>
              <span className={styles.name}>{cluster?.name ?? '\u00a0'}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
