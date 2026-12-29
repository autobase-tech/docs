import React from 'react';
import styles from './Choice.module.css';

// A row of buttons where one is always active.
export default function Choice({ label, options, value, onChange, isLabelHidden }) {
  return (
    <div className={styles.choice} role="group" aria-label={label}>
      {!isLabelHidden && <span className={styles.label} aria-hidden="true">{label}</span>}
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
