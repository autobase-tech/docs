import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import AB1, { DeskItems } from '../AB1';
import useGaze from '../AB1/useGaze';
import ExternalArrow from '../Site/ExternalArrow';
import Header from '../Site/Header';
import actions from '../Site/actions.module.css';
import { DEMO_URL, START_PATH } from '../Site/links';
import useReducedMotion from '../Site/useReducedMotion';
import Board from './Board';
import Drawers from './Drawers';
import { boards } from './boards';
import { DESCRIPTION, FREE_NOTE, HEADLINE, RECOVERY_LINE, SIGNATURE_LINE, SMALL_TALK, TOPICS } from './content';
import useService from './useService';
import styles from './styles.module.css';

const GREETING_DELAY_MS = 2600;
const LINE_MS = 7000;
const NIGHT_ENDS_AT = 6;
// Below this width the page scrolls. Keep in step with styles.module.css.
const NARROW_SCREEN = '(max-width: 900px)';
const CALM = { count: 0, mood: 'calm' };

const drawerId = (topic) => `drawer-${topic}`;

function statusText({ count, mood }) {
  if (mood === 'alert') return 'Incident in progress. AB-1 is on it.';
  if (count === 0) return undefined;
  return `${count} incident${count === 1 ? '' : 's'} handled. 0 needed you.`;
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

function scrollIfNarrow(top, isMotionReduced) {
  if (!window.matchMedia(NARROW_SCREEN).matches) return;
  window.scrollTo({ top, behavior: isMotionReduced ? 'auto' : 'smooth' });
}

// AB-1 speaks first, once, unless the visitor is already busy. A tab opened in the
// background waits until somebody looks at it.
function useGreeting(greet, isBusy) {
  const isOver = useRef(false);

  useEffect(() => {
    if (isBusy) isOver.current = true;
    if (isOver.current) return undefined;

    let timer;
    const start = () => {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(greet, GREETING_DELAY_MS);
    };

    start();
    document.addEventListener('visibilitychange', start);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', start);
    };
  }, [greet, isBusy]);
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
      say(`Gone ${absence}. ${SIGNATURE_LINE}`, { isBrief: true });
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [say]);
}

export default function OnDuty() {
  // The footer of the other pages links to the boards.
  const { collectAnchor } = useBrokenLinks();
  TOPICS.forEach(({ hash }) => collectAnchor(hash));

  const isMotionReduced = useReducedMotion();
  const { requested, shown, isAway, request, present } = useService(isMotionReduced);
  const [incident, setIncident] = useState(CALM);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [line, say] = useSpeech();
  const { robotRef, lookAt, lookAtElement, lookAway } = useGaze();
  useWelcomeBack(say);
  const smallTalkRef = useRef(0);
  const reportedIncidentsRef = useRef(0);
  const boardTitleRefs = useRef({});
  const shouldFocusBoard = useRef(false);
  const isMotionReducedRef = useRef(isMotionReduced);
  isMotionReducedRef.current = isMotionReduced;

  const open = useCallback((topic) => {
    shouldFocusBoard.current = true;
    say(null);
    request(topic);
  }, [request, say]);

  const putAway = useCallback(() => {
    request(null);
    say(incident.count > reportedIncidentsRef.current ? SIGNATURE_LINE : null, { isBrief: true });
    reportedIncidentsRef.current = incident.count;
    scrollIfNarrow(0, isMotionReducedRef.current);
  }, [incident.count, request, say]);

  const close = useCallback(() => {
    if (requested === null) return;
    document.getElementById(drawerId(requested))?.focus({ preventScroll: true });
    putAway();
  }, [putAway, requested]);

  // The logo leads to this very page, so nothing would happen by itself.
  const goHome = () => {
    setIsMenuOpen(false);
    if (requested !== null) putAway();
  };

  // Links such as /#savings open the matching drawer. Without the hash the
  // desk is clear again.
  useEffect(() => {
    const openFromHash = () => {
      const hash = window.location.hash.slice(1);
      const topic = TOPICS.find((entry) => entry.hash === hash || (hash && entry.formerHash === hash));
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
    scrollIfNarrow(window.scrollY + drawing.top + drawing.height / 10, isMotionReducedRef.current);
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

  const chat = useCallback(() => {
    const now = new Date();
    const lines = now.getHours() < NIGHT_ENDS_AT
      ? [`It’s ${now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}. Go to sleep. I’ve got this.`, ...SMALL_TALK]
      : SMALL_TALK;
    say(lines[smallTalkRef.current % lines.length], { isBrief: true });
    smallTalkRef.current += 1;
  }, [say]);
  useGreeting(chat, isMenuOpen || requested !== null || line !== null);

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
      data-menu={isMenuOpen || undefined}
    >
      <Header
        status={statusText(incident)}
        mood={incident.mood}
        hasStart={requested !== null || isMenuOpen}
        isMenuOpen={isMenuOpen}
        onMenuChange={setIsMenuOpen}
        onHome={goHome}
      />

      <main className={styles.room} onPointerMove={(event) => {
        if (shown !== null && event.pointerType === 'mouse') lookAt(event.clientX, event.clientY);
      }}>
        <section className={styles.copy} aria-labelledby="on-duty-title">
          <h1 id="on-duty-title" className={styles.headline}>
            {HEADLINE.first.map((line) => <span key={line}>{line} </span>)}
            <span className={styles.reply}>{HEADLINE.second}</span>
          </h1>
          <p className={styles.description}>
            {DESCRIPTION.map((sentence) => <span key={sentence}>{sentence} </span>)}
          </p>
          <div className={styles.actions}>
            <Link to={START_PATH} className={actions.primary}>Start free</Link>
            <a href={DEMO_URL} className={actions.secondary} target="_blank" rel="noopener noreferrer">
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
