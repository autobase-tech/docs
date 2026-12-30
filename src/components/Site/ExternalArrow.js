import React from 'react';
import styles from './ExternalArrow.module.css';

// Marks a link that opens a new tab. Drawn, because the character ↗ comes from a
// different font on every system, and phones may show it as an emoji.
export default function ExternalArrow() {
  return (
    <svg className={styles.arrow} viewBox="0 0 10 10" aria-hidden="true" focusable="false">
      <path d="M1 9l8-8M2.5 1H9v6.5" />
    </svg>
  );
}
