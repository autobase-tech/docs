import React, { useEffect, useRef, useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useColorMode } from '@docusaurus/theme-common';
import actions from '../Site/actions.module.css';
import Title from '../Site/Title';
import useReducedMotion from '../Site/useReducedMotion';
import DocsLink from './DocsLink';
import { RECORDINGS } from './recordings';
import styles from './Tour.module.css';

const PREFETCH_DELAY_MS = 1500;
const ICONS = {
  pause: 'M5.5 3v10M10.5 3v10',
  play: 'M5 3l8 5-8 5z',
  fullscreen: 'M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10',
};
const KEY_STEPS = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

const at = (index) => RECORDINGS[(index + RECORDINGS.length) % RECORDINGS.length];

function useIsInView(ref) {
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.35 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return isInView;
}

// Fetches the next recording while the current one plays, unless the connection is
// slow or metered.
function usePrefetch(url, isPlaying) {
  const fetched = useRef(new Set());

  useEffect(() => {
    if (!isPlaying || fetched.current.has(url)) return undefined;
    const { saveData, effectiveType } = navigator.connection ?? {};
    if (saveData || ['slow-2g', '2g'].includes(effectiveType)) return undefined;

    const timer = window.setTimeout(() => {
      const link = Object.assign(document.createElement('link'), { rel: 'prefetch', as: 'video', href: url });
      document.head.appendChild(link);
      fetched.current.add(url);
    }, PREFETCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [url, isPlaying]);
}

function BarButton({ icon, label, onClick }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}>
      <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d={ICONS[icon]} /></svg>
    </button>
  );
}

export default function Tour() {
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState('loading');
  const [isPaused, setIsPaused] = useState(false);
  const isMotionReduced = useReducedMotion();
  const windowRef = useRef(null);
  const videoRef = useRef(null);
  const tabsRef = useRef(null);
  const isInView = useIsInView(windowRef);
  const { colorMode } = useColorMode();
  const mediaRoot = useBaseUrl('/video/platform-overview/');

  const fileOf = ({ file }) => `${mediaRoot}${file}${colorMode === 'dark' ? '.dark' : ''}.mp4`;
  const demo = RECORDINGS[index];
  const source = fileOf(demo);
  const isPlaying = isInView && !isPaused && !isMotionReduced;
  usePrefetch(fileOf(at(index + 1)), isPlaying && status === 'ready');

  useEffect(() => setStatus('loading'), [source]);

  useEffect(() => {
    if (isPlaying) videoRef.current.play().catch(() => {});
    else videoRef.current.pause();
  }, [isPlaying, source, status]);

  // On narrow screens the row of tabs scrolls: keep the active one visible
  // without moving the page. Its line shows how much of the recording is over.
  useEffect(() => {
    const tabs = tabsRef.current;
    const tab = tabs.children[index];
    if (tabs.scrollWidth > tabs.clientWidth) {
      tabs.scrollTo({
        left: tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2,
        behavior: isMotionReduced ? 'auto' : 'smooth',
      });
    }
    if (!isMotionReduced) tab.style.setProperty('--progress', 0);
    return () => tab.style.removeProperty('--progress');
  }, [index, isMotionReduced]);

  const showProgress = ({ currentTarget: { currentTime, duration } }) => {
    if (isMotionReduced || !duration) return;
    tabsRef.current.children[index].style.setProperty('--progress', currentTime / duration);
  };

  const handleTabKeyDown = (event) => {
    const next = { Home: 0, End: RECORDINGS.length - 1 }[event.key] ?? (event.key in KEY_STEPS ? index + KEY_STEPS[event.key] : null);
    if (next === null || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const target = (next + RECORDINGS.length) % RECORDINGS.length;
    setIndex(target);
    tabsRef.current.children[target].focus();
  };

  const openFullscreen = () => {
    const video = videoRef.current;
    if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
    else video.webkitEnterFullscreen?.();
  };

  return (
    <section className={styles.tour} aria-labelledby="platform-title">
      <Title as="h1" id="platform-title" first="One console." second="Every cluster." />
      <p className={styles.lead}>
        Create, configure, upgrade and monitor PostgreSQL clusters on servers you own.
      </p>

      <div className={styles.stage}>
        <div ref={tabsRef} className={styles.tabs} role="tablist" aria-label="Tour of the console">
          {RECORDINGS.map(({ id, label }, position) => (
            <button
              key={id}
              id={`tour-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={position === index}
              aria-controls="tour-panel"
              tabIndex={position === index ? 0 : -1}
              onClick={() => setIndex(position)}
              onKeyDown={handleTabKeyDown}
            >
              {label}
            </button>
          ))}
        </div>

        <div id="tour-panel" role="tabpanel" aria-labelledby={`tour-tab-${demo.id}`}>
          <div ref={windowRef} className={styles.window}>
            <div className={styles.bar}>
              <span className={styles.lights} aria-hidden="true"><span /><span /><span /></span>
              <span className={styles.address} aria-hidden="true">autobase.my-company.com</span>
              {/* With reduced motion the video has controls of its own. */}
              {!isMotionReduced && (
                <>
                  <BarButton
                    icon={isPaused ? 'play' : 'pause'}
                    label={isPaused ? 'Play' : 'Pause'}
                    onClick={() => setIsPaused((value) => !value)}
                  />
                  <BarButton icon="fullscreen" label="Full screen" onClick={openFullscreen} />
                </>
              )}
            </div>
            <div className={styles.screen}>
              <video
                key={source}
                ref={videoRef}
                src={source}
                data-ready={status === 'ready' || undefined}
                muted
                playsInline
                preload="auto"
                controls={isMotionReduced}
                aria-label={`Recording: ${demo.label}`}
                onCanPlay={() => setStatus('ready')}
                onTimeUpdate={showProgress}
                onEnded={() => isPlaying && setIndex((index + 1) % RECORDINGS.length)}
                onError={() => setStatus('error')}
              />
              {status !== 'ready' && (
                <p key={status} className={styles.message} role="status">
                  {status === 'error' ? 'The recording did not load.' : 'Loading the recording…'}
                </p>
              )}
            </div>
          </div>

          {/* All captions stay in the document: they are the text version of the tour. */}
          {RECORDINGS.map(({ id, label, text, guide }) => (
            <div key={id} className={styles.caption} hidden={id !== demo.id}>
              <h2>{label}</h2>
              <p>{text}</p>
              {guide && <DocsLink className={actions.link} to={guide.to}>{guide.label}</DocsLink>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
