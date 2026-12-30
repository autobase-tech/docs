import React, { useRef } from 'react';
import styles from './styles.module.css';

export default function Drawers({ topics, openTopic, getId, onSelect, onNotice, onIgnore }) {
  const rootRef = useRef(null);

  // Arrow keys walk along the desk. Tab still visits every drawer, and shortcuts
  // such as Alt+Left (back) stay with the browser.
  const handleKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const drawers = [...rootRef.current.querySelectorAll('button')];
    const index = drawers.indexOf(document.activeElement);
    drawers[(index + step + drawers.length) % drawers.length].focus();
    event.preventDefault();
  };

  return (
    <div className={styles.desk}>
      <div ref={rootRef} className={styles.drawers} role="group" aria-label="Ask AB-1">
        {topics.map((topic) => (
          <button
            key={topic.id}
            id={getId(topic.id)}
            type="button"
            className={styles.drawer}
            aria-expanded={openTopic === topic.id}
            aria-controls={topic.hash}
            onClick={() => onSelect(topic.id)}
            onKeyDown={handleKeyDown}
            onPointerEnter={(event) => onNotice?.(event.currentTarget)}
            onPointerLeave={() => onIgnore?.()}
            onFocus={(event) => onNotice?.(event.currentTarget)}
            onBlur={() => onIgnore?.()}
          >
            <span className={styles.drawerFace}>
              <span className={styles.drawerLabel}>{topic.label}</span>
              <span className={styles.drawerPull} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
