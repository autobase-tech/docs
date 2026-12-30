import React from 'react';
import clsx from 'clsx';
import { disk, diskShade } from '../../AB1/geometry';
import styles from './Machine.module.css';

// A database node. Like AB-1's head, it is a cylinder of three disks with two
// lights in the middle one.
const DISK = [48, 44, 9];
const cap = [...DISK, 14, 29];
const middle = [...DISK, 32, 54];
const base = [...DISK, 57, 74];

// A node is built from the bottom up. So many of its disks are still missing.
const MISSING = { slot: 3, server: 2, installed: 1, copying: 1 };

// `state` is the role of a node in the stories of HowItWorks.
export default function Machine({ state = 'replica' }) {
  const missing = MISSING[state] ?? 0;
  const isBusy = ['copying', 'loading', 'saving'].includes(state);

  return (
    <svg className={styles.machine} viewBox="0 0 96 88" data-state={state} aria-hidden="true" focusable="false">
      <g className={clsx(styles.base, missing >= 3 && styles.missing)}>
        <path className={styles.shell} d={disk(...base)} />
        <path className={styles.shade} d={diskShade(...base)} />
      </g>
      <path className={clsx(styles.glass, missing >= 2 && styles.missing)} d={disk(...middle)} />
      {missing === 0 && !isBusy && <path className={styles.eyes} d="M27 46h11v11H27zM58 46h11v11H58z" />}
      {isBusy && (
        <g className={styles.progress}>
          <path d="M20 50.5h56" />
          <path d="M20 50.5h56" />
        </g>
      )}
      <g className={clsx(styles.cap, missing >= 1 && styles.missing)}>
        <path className={styles.shell} d={disk(...cap)} />
        <path className={styles.shade} d={diskShade(...cap)} />
        <ellipse className={styles.top} cx="48" cy="14" rx="44" ry="9" />
      </g>
    </svg>
  );
}
