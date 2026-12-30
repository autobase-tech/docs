import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import AB1, { DeskItems } from './AB1';
import Board from './Board';
import Drawers from './Drawers';
import ExternalArrow from './ExternalArrow';
import Header from './Header';
import { boards } from './boards';
import {
  DEFAULT_HEADLINE, DEMO_URL, DESCRIPTION, FREE_NOTE, HEADLINES, RECOVERY_LINE, SMALL_TALK, START_PATH, TOPICS,
} from './content';
import useGaze from './useGaze';
import useMotionPreference from './useMotionPreference';
import useService from './useService';
import styles from './styles.module.css';

const LINE_MS = 7000;
const NIGHT_ENDS_AT = 6;
// Below this width the page scrolls. Keep in step with styles.module.css.
const NARROW_SCREEN = '(max-width: 900px)';
const CALM = { count: 0, mood: 'calm' };

const drawerId = (topic) => `drawer-${topic}`;

function useHeadline() {
  const [name, setName] = useState(DEFAULT_HEADLINE);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('headline');
    if (Object.hasOwn(HEADLINES, requested ?? '')) setName(requested);
  }, []);

  return HEADLINES[name];
}

// What AB-1 is saying. Small talk fades; a line about the open board stays.
function useSpeech() {
  const [line, setLine] = useState(null);

  useEffect(() => {
    if (!line?.isBrief) return undefined;
    const timer = window.setTimeout(() => setLine(null), LINE_MS);
    return () => window.clearTimeout(timer);
  }, [line]);

  const say = useCallback((text, { isBrief = false } = {}) => {
    setLine(text === null ? null : { text, isBrief });
  }, []);

  return [line?.text ?? null, say];
}

function scrollIfNarrow(top, motion) {
  if (!window.matchMedia(NARROW_SCREEN).matches) return;
  window.scrollTo({ top, behavior: motion === 'off' ? 'auto' : 'smooth' });
}

// Leave the tab for a while, and AB-1 reports on what you missed.
function useWelcomeBack(say) {
  useEffect(() => {
    let leftAt = null;
    const onVisibilityChange = () => {
      if (document.hidden) {
        leftAt = Date.now();
        return;
      }
      const minutes = leftAt === null ? 0 : Math.floor((Date.now() - leftAt) / 60_000);
      leftAt = null;
      if (minutes === 0) return;
      const absence = minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h`;
      say(`You were gone ${absence}. Nothing happened.`, { isBrief: true });
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [say]);
}

export default function OnDuty() {
  const headline = useHeadline();
  const [motion, setMotion] = useMotionPreference();
  const isMotionOff = motion === 'off';
  const { requested, shown, isAway, request, present } = useService(isMotionOff);
  const [incident, setIncident] = useState(CALM);
  const [line, say] = useSpeech();
  const { robotRef, lookAt, lookAtElement, lookAway } = useGaze();
  useWelcomeBack(say);
  const smallTalkRef = useRef(0);
  const boardTitleRefs = useRef({});
  const shouldFocusBoard = useRef(false);
  const motionRef = useRef(motion);
  motionRef.current = motion;

  const open = useCallback((topic) => {
    shouldFocusBoard.current = true;
    say(null);
    request(topic);
  }, [request, say]);

  const close = useCallback(() => {
    if (requested === null) return;
    document.getElementById(drawerId(requested))?.focus({ preventScroll: true });
    request(null);
    say(incident.count > 0 ? 'Handled. Nobody noticed.' : null, { isBrief: true });
    scrollIfNarrow(0, motionRef.current);
  }, [incident.count, request, requested, say]);

  // Links such as /on-duty#savings open the matching drawer. Without the hash the
  // desk is clear again.
  useEffect(() => {
    const openFromHash = () => {
      const hash = window.location.hash.slice(1);
      const topic = TOPICS.find((entry) => entry.hash === hash);
      if (!topic && hash) return;
      if (!topic) say(null);
      present(topic?.id ?? null);
    };

    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, [present, say]);

  // Keep the address in step without adding history entries.
  useEffect(() => {
    const topic = TOPICS.find(({ id }) => id === requested);
    const known = TOPICS.some(({ hash }) => `#${hash}` === window.location.hash);
    if (!topic && !known) return;
    const { pathname, search } = window.location;
    window.history.replaceState(window.history.state, '', `${pathname}${search}${topic ? `#${topic.hash}` : ''}`);
  }, [requested]);

  useEffect(() => {
    lookAway();
    if (shown === null) return;

    say(TOPICS.find(({ id }) => id === shown).line);
    // AB-1 at the top of the screen, the board right below the desk. The first
    // tenth of the drawing is empty.
    const drawing = robotRef.current.getBoundingClientRect();
    scrollIfNarrow(window.scrollY + drawing.top + drawing.height / 10, motionRef.current);
    if (shouldFocusBoard.current) {
      shouldFocusBoard.current = false;
      boardTitleRefs.current[shown]?.focus({ preventScroll: true });
    }
  }, [shown, lookAway, robotRef, say]);

  useEffect(() => {
    if (requested === null) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [close, requested]);

  const chat = () => {
    const now = new Date();
    const lines = now.getHours() < NIGHT_ENDS_AT
      ? [`It’s ${now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}. Go to sleep. I’ve got this.`, ...SMALL_TALK]
      : SMALL_TALK;
    say(lines[smallTalkRef.current % lines.length], { isBrief: true });
    smallTalkRef.current += 1;
  };

  const incidents = useMemo(() => ({
    onFailure: () => {
      setIncident(({ count }) => ({ count: count + 1, mood: 'alert' }));
      say('Noticed.');
    },
    onRecovery: () => {
      setIncident(({ count }) => ({ count, mood: 'handled' }));
      say(RECOVERY_LINE);
    },
    onReset: () => setIncident(({ count }) => ({ count, mood: 'calm' })),
  }), [say]);

  return (
    <div
      className={styles.page}
      data-open={requested !== null || undefined}
      data-motion={motion}
    >
      <Header
        incident={incident}
        isBoardOpen={requested !== null}
        motion={motion}
        onMotionChange={setMotion}
      />

      <main className={styles.room} onPointerMove={(event) => {
        if (shown !== null && event.pointerType === 'mouse') lookAt(event.clientX, event.clientY);
      }}>
        <section className={styles.copy} aria-labelledby="on-duty-title">
          <h1 id="on-duty-title" className={styles.headline}>
            <span>{headline.first}</span>{' '}
            <span className={styles.reply}>{headline.second}</span>
          </h1>
          <p className={styles.description}>
            {DESCRIPTION.map((sentence) => <span key={sentence}>{sentence} </span>)}
          </p>
          <div className={styles.actions}>
            <Link to={START_PATH} className={styles.primaryAction}>Start free</Link>
            <a href={DEMO_URL} className={styles.secondaryAction} target="_blank" rel="noopener noreferrer">
              Open live demo<ExternalArrow />
            </a>
          </div>
          <p className={styles.freeNote}>{FREE_NOTE} <Link to="/pricing">See plans</Link></p>
        </section>

        <div className={styles.scene}>
          <div className={styles.behindDesk}>
            <AB1 svgRef={robotRef} item={shown} isAway={isAway} mood={incident.mood} />
          </div>
          <div className={styles.deskTop} aria-hidden="true" />
          <div className={styles.onDesk}><DeskItems isLaptopOpen={requested === null && !isAway} /></div>
          <p className={styles.speech} aria-live={shown === null ? 'polite' : 'off'}>
            {line && !isAway && <span key={line}>{line}</span>}
          </p>
          {requested === null && (
            <button
              type="button"
              className={styles.robotButton}
              aria-label="Talk to AB-1, the engineer on duty"
              onClick={chat}
              onPointerMove={(event) => lookAt(event.clientX, event.clientY)}
              onPointerLeave={lookAway}
            />
          )}
        </div>

        <Drawers
          topics={TOPICS}
          openTopic={requested}
          getId={drawerId}
          onSelect={(topic) => {
            if (isAway && requested === topic) return;
            if (requested === topic) close();
            else open(topic);
          }}
          onNotice={shown === null ? lookAtElement : undefined}
          onIgnore={shown === null ? lookAway : undefined}
        />

        <div className={styles.boards}>
          {TOPICS.map((topic) => {
            const Content = boards[topic.id];
            return (
              <Board
                key={topic.id}
                id={topic.hash}
                title={topic.title ?? topic.label}
                titleRef={(element) => { boardTitleRefs.current[topic.id] = element; }}
                isOpen={shown === topic.id}
                isLeaving={isAway}
                onClose={close}
              >
                <Content
                  isRequested={requested === topic.id}
                  isOpen={shown === topic.id && !isAway}
                  incidents={incidents}
                />
              </Board>
            );
          })}
        </div>
      </main>
    </div>
  );
}
