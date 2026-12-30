import React from 'react';
import styles from './Choice.module.css';

// A row of buttons where one is always active. An option can name the element it
// `controls`.
export default function Choice({ label, options, value, onChange, isLabelHidden }) {
  return (
    <div className={styles.choice} role="group" aria-label={label}>
      {!isLabelHidden && <span className={styles.label} aria-hidden="true">{label}</span>}
      <span className={styles.options}>
        {options.map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={option.value === value}
            aria-controls={option.controls}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </span>
    </div>
  );
}
