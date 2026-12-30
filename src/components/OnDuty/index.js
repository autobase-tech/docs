import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import AB1, { DeskItems } from '../AB1';
import useGaze from '../AB1/useGaze';
import ExternalArrow from '../Site/ExternalArrow';
import Header from '../Site/Header';
import actions from '../Site/actions.module.css';
import { DEMO_URL, START_PATH } from '../Site/links';
import useReducedMotion from '../Site/useReducedMotion';
import Board, { getEntryId } from './Board';
import Drawers from './Drawers';
import { DESCRIPTION, FREE_NOTE, HEADLINE, SMALL_TALK, TOPICS } from './content';
import { SIGNATURE_LINE } from './lines.mjs';
import useService from './useService';
import styles from './styles.module.css';

const GREETING_DELAY_MS = 2600;
const LINE_MS = 7000;
const NIGHT_ENDS_AT = 6;
// Below this width the page scrolls. Keep in step with styles.module.css.
const NARROW_SCREEN = '(max-width: 900px)';

const drawerId = (topic) => `drawer-${topic}`;
const HASHES = [...new Set(TOPICS.flatMap(({ hash, sheets }) => [hash, ...sheets.map((sheet) => sheet.hash)]))];

function statusText(count, mood) {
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
  // Other pages link to the boards.
  const { collectAnchor } = useBrokenLinks();
  HASHES.forEach(collectAnchor);

  const isMotionReduced = useReducedMotion();
  const { requested, shown, isAway, request, present } = useService(isMotionReduced);
  const [turnedTo, setTurnedTo] = useState(null);
  const [cues, setCues] = useState({});
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [line, say] = useSpeech();
  const { robotRef, lookAt, lookAtElement, lookAway } = useGaze();
  useWelcomeBack(say);
  const smallTalkRef = useRef(0);
  const reportedIncidentsRef = useRef(0);
  const shouldFocusBoard = useRef(false);
  const entryIdRef = useRef(null);
  const isMotionReducedRef = useRef(isMotionReduced);
  isMotionReducedRef.current = isMotionReduced;

  // The sheet on top of every drawer: the one behind the tab the visitor turned to, or the first.
  const sheetOf = ({ sheets }) => sheets.find(({ id }) => id === turnedTo) ?? sheets[0];
  const shownTopic = TOPICS.find(({ id }) => id === shown);
  const shownSheet = shownTopic && sheetOf(shownTopic);
  entryIdRef.current = shownTopic && getEntryId(shownTopic, shownSheet.id);

  // What the sheet asks of AB-1. While AB-1 is below the desk, nobody sees an incident.
  const cue = cues[shownSheet?.id] ?? {};
  const mood = (!isAway && cue.mood) || 'calm';
  const incidentCount = Object.values(cues).reduce((sum, { incidents = 0 }) => sum + incidents, 0);
  const takeCue = useCallback((sheet, next) => setCues((all) => ({ ...all, [sheet]: next })), []);

  const open = useCallback((topic) => {
    shouldFocusBoard.current = true;
    say(null);
    request(topic);
  }, [request, say]);

  const putAway = useCallback(() => {
    request(null);
    say(incidentCount > reportedIncidentsRef.current ? SIGNATURE_LINE : null, { isBrief: true });
    reportedIncidentsRef.current = incidentCount;
    scrollIfNarrow(0, isMotionReducedRef.current);
  }, [incidentCount, request, say]);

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

  // Links such as /#savings or /#backups open the matching drawer. Without the hash the
  // desk is clear again.
  useEffect(() => {
    const openFromHash = () => {
      const hash = window.location.hash.slice(1);
      const isWanted = (sheet) => sheet.hash === hash || (hash && sheet.formerHash === hash);
      const topic = TOPICS.find(({ sheets }) => sheets.some(isWanted));
      if (!topic && hash) return;
      if (topic) setTurnedTo(topic.sheets.find(isWanted).id);
      else say(null);
      present(topic?.id ?? null);
    };

    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, [present, say]);

  // Keep the address in step without adding history entries.
  const requestedTopic = TOPICS.find(({ id }) => id === requested);
  const requestedHash = requestedTopic && sheetOf(requestedTopic).hash;
  useEffect(() => {
    const { pathname, search, hash } = window.location;
    if (!requestedHash && !HASHES.includes(hash.slice(1))) return;
    window.history.replaceState(window.history.state, '', `${pathname}${search}${requestedHash ? `#${requestedHash}` : ''}`);
  }, [requestedHash]);

  const boardLine = shownSheet ? cue.line ?? shownSheet.line : null;
  useEffect(() => {
    if (boardLine !== null && !isAway) say(boardLine);
  }, [boardLine, isAway, say]);

  useEffect(() => {
    lookAway();
    if (shown === null) return;

    // AB-1 at the top of the screen, the board right below the desk. The first
    // tenth of the drawing is empty.
    const drawing = robotRef.current.getBoundingClientRect();
    scrollIfNarrow(window.scrollY + drawing.top + drawing.height / 10, isMotionReducedRef.current);
    if (shouldFocusBoard.current) {
      shouldFocusBoard.current = false;
      document.getElementById(entryIdRef.current)?.focus({ preventScroll: true });
    }
  }, [shown, lookAway, robotRef]);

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

  return (
    <div
      className={styles.page}
      data-open={requested !== null || undefined}
      data-menu={isMenuOpen || undefined}
    >
      <Header
        status={(!isAway && cue.status) || statusText(incidentCount, mood)}
        mood={mood}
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
            <AB1
              svgRef={robotRef}
              service={shown}
              item={shownSheet?.id}
              isTrayEmpty={cue.isTrayEmpty}
              itemsLeft={cue.itemsLeft}
              isAway={isAway}
              mood={mood}
            />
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
          {TOPICS.map((topic) => (
            <Board
              key={topic.id}
              topic={topic}
              openSheet={sheetOf(topic).id}
              isRequested={requested === topic.id}
              isShown={shown === topic.id}
              isLeaving={isAway}
              onTurn={setTurnedTo}
              onClose={close}
              onCue={takeCue}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
