import React from 'react';
import clsx from 'clsx';
import Machine from '../Machine';
import Traffic from './Traffic';
import YourApp from './YourApp';
import { backupBefore, BACKUPS, DROPPED_AT, FIRST_MOMENT, LAST_MOMENT, toHours, toSeconds } from './backups.mjs';
import drawing from './drawing.module.css';
import styles from './Timeline.module.css';

// The part of the day that is drawn: a little more than the backups and the mistake need.
const HOUR = 3600;
const [FROM, TO] = [3.1 * HOUR, 18.4 * HOUR];
const percent = (moment) => ((moment - FROM) / (TO - FROM)) * 100;
const between = (start, end) => ({ left: `${percent(start)}%`, width: `${percent(end) - percent(start)}%` });
const line = (start, end) => `M${percent(start)} 5H${percent(end)}`;

// A pointer can pick any second. The arrow keys would take hours for that.
const KEY_STEPS = { ArrowLeft: -HOUR / 6, ArrowDown: -HOUR / 6, ArrowRight: HOUR / 6, ArrowUp: HOUR / 6, PageDown: -HOUR, PageUp: HOUR };

// The tables of the application above, the backups of the day below. `target` is the moment
// to restore, or null while nothing is lost. `phase` is `rest`, `pick` or a step of the
// restore.
export default function Timeline({ tables, app, isAppWaiting, target, phase, dispatch }) {
  const pick = (moment) => dispatch({ type: 'pick', target: moment });
  const handleKeyDown = (event) => {
    const step = KEY_STEPS[event.key];
    if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    pick(target + step);
  };

  const isLost = target !== null;
  const source = isLost ? backupBefore(target) : null;
  const sourceState = phase === 'load' ? 'loading' : 'primary';
  // The line is solid up to the moment that is safe, or picked.
  const end = isLost ? target : DROPPED_AT;

  return (
    <div className={clsx(drawing.drawing, styles.day)} data-phase={phase}>
      <div>
        <YourApp isWaiting={isAppWaiting}>{app}</YourApp>
        <span className={styles.wire} />
        <ul className={styles.tables}>
          {tables.map(({ name, state }) => (
            <li key={name} data-state={state} data-name={name}>{state === 'gone' ? <del>{name}</del> : name}</li>
          ))}
        </ul>
      </div>

      <div className={styles.timeline}>
        <svg className={drawing.lines} viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
          <path className={styles.future} d={line(end, TO)} />
          <Traffic path={line(FROM, end)} isStopped={isLost} />
          {phase === 'pick' && <Traffic path={line(source, target)} isMain />}
        </svg>
        {isLost && phase !== 'pick' && <span className={styles.replayed} style={between(source, target)} />}

        <ol className={styles.backups} aria-label="Backups of the day">
          {BACKUPS.map((start) => (
            <li key={start} style={{ left: `${percent(start)}%` }} data-source={start === source || undefined}>
              <Machine state={start === source ? sourceState : 'replica'} />
              {toHours(start)}
            </li>
          ))}
        </ol>
        <span className={styles.mistake} style={{ left: `${percent(DROPPED_AT)}%` }} data-lost={isLost || undefined}>
          {isLost ? 'dropped' : 'now'}
        </span>

        {isLost && (
          <div className={styles.picker} style={between(FIRST_MOMENT, LAST_MOMENT)}>
            <input
              type="range"
              aria-label="Moment to restore"
              aria-valuetext={toSeconds(target)}
              min={FIRST_MOMENT}
              max={LAST_MOMENT}
              value={target}
              disabled={phase !== 'pick'}
              onChange={(event) => pick(Number(event.target.value))}
              onKeyDown={handleKeyDown}
            />
            <span
              className={styles.handle}
              style={{ '--at': (target - FIRST_MOMENT) / (LAST_MOMENT - FIRST_MOMENT) }}
              aria-hidden="true"
            >
              <span className={styles.flag}>{toSeconds(target)}</span>
              <svg viewBox="0 0 22 22" focusable="false">
                <path d="M1 1h20v20H1z" />
                {phase === 'pick' && <path d="M9 7l-4 4 4 4M13 7l4 4-4 4" />}
              </svg>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
