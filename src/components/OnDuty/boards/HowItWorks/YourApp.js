import React from 'react';
import styles from './drawing.module.css';

// The visitor's application, at the top of every drawing. `children` is what it is doing.
export default function YourApp({ isWaiting, children }) {
  return (
    <p className={styles.app} data-waiting={isWaiting || undefined}>
      <strong>Your app</strong> <span>{children}</span>
    </p>
  );
}
