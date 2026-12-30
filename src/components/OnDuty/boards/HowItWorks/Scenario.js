import React, { useEffect, useReducer } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { DEMO_URL } from '../../../Site/links';
import ExternalArrow from '../../../Site/ExternalArrow';
import shared from '../shared.module.css';
import styles from './Scenario.module.css';

// "node-1" stays in one piece at the end of a line.
const keepNames = (text) => text.replace(/node-/g, 'node-\u2060');

// Plays one of the stories: its drawing, one button, what is happening right now and, once
// there is something to follow, the steps, if the story names them. `Drawing` draws what the
// story describes. An action without a type is one that is going on.
export default function Scenario({ id, story, Drawing, isShown, isOpen, onCue }) {
  const { lead, guide, stepsLabel, steps, initialState, nextState, describe } = story;
  const [state, dispatch] = useReducer(nextState, initialState);
  const { step, isFresh } = state;
  const { drawing, summary, action, cue } = describe(state);
  const isRunning = step !== null;

  useEffect(() => {
    if (!isOpen || step === null) return undefined;
    const timer = window.setTimeout(() => dispatch({ type: 'advance' }), steps[step].ms);
    return () => window.clearTimeout(timer);
  }, [isOpen, step, steps]);

  // If the visitor leaves halfway, AB-1 finishes the job without an audience. This waits
  // until the board is out of sight, so nothing jumps while it sinks.
  useEffect(() => {
    if (!isShown) dispatch({ type: 'settle' });
  }, [isShown]);

  const { line, mood, status, incidents, isTrayEmpty, itemsLeft } = cue;
  useEffect(() => {
    onCue(id, { line, mood, status, incidents, isTrayEmpty, itemsLeft });
  }, [onCue, id, line, mood, status, incidents, isTrayEmpty, itemsLeft]);

  return (
    <div className={styles.scenario} style={isRunning ? { '--step': `${steps[step].ms}ms` } : undefined}>
      <p className={clsx(shared.lead, styles.lead)}>{lead}</p>

      <Drawing {...drawing} dispatch={dispatch} />

      <div className={styles.controls}>
        <button
          type="button"
          className={shared.action}
          aria-disabled={!action.type}
          onClick={() => dispatch({ type: action.type })}
        >
          {action.label}
        </button>
        <p role="status">
          {keepNames(summary)}{' '}
          {!isRunning && line && <span className={styles.quote}>“{line}”</span>}
        </p>
      </div>

      {stepsLabel && (
        <ol className={styles.steps} data-quiet={(!isRunning && isFresh) || undefined} aria-label={stepsLabel}>
          {steps.map(({ id: stepId, label }, index) => (
            <li
              key={stepId}
              data-state={(isRunning ? index < step : !isFresh) ? 'done' : undefined}
              aria-current={index === step ? 'step' : undefined}
            >
              {label}
            </li>
          ))}
        </ol>
      )}

      <p className={clsx(shared.note, styles.note)}>
        Illustrative simulation, sped up.{' '}
        <a href={DEMO_URL} target="_blank" rel="noopener noreferrer">Open the live demo<ExternalArrow /></a>
        <Link to={guide.to}>{guide.label}</Link>
      </p>
    </div>
  );
}
