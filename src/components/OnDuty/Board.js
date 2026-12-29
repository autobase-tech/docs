import React from 'react';
import styles from './styles.module.css';

// All boards stay in the document, so their content is crawlable and Escape,
// focus and links behave the same for every topic.
export default function Board({ id, title, titleRef, isOpen, isLeaving, onClose, children }) {
  return (
    <section
      id={id}
      className={styles.board}
      aria-labelledby={`${id}-title`}
      hidden={!isOpen}
      data-leaving={isLeaving || undefined}
    >
      <header className={styles.boardHeader}>
        <h2 id={`${id}-title`} ref={titleRef} tabIndex={-1}>
          {title.second ? <>{title.first} <span>{title.second}</span></> : title}
        </h2>
        <button type="button" className={styles.boardClose} onClick={onClose}>
          Close <kbd>Esc</kbd>
        </button>
      </header>
      {children}
    </section>
  );
}
