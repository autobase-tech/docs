import React from 'react';
import { disk, diskShade } from '../../AB1/geometry';
import styles from './Machine.module.css';

// A database node. Like AB-1's head, it is a cylinder of three disks with two
// lights in the middle one.
const DISK = [48, 44, 9];
const cap = [...DISK, 14, 29];
const middle = [...DISK, 32, 54];
const base = [...DISK, 57, 74];

// `state` is a role from failover.mjs.
export default function Machine({ state = 'replica' }) {
  return (
    <svg className={styles.machine} viewBox="0 0 96 88" data-state={state} aria-hidden="true" focusable="false">
      <g className={styles.base}>
        <path className={styles.shell} d={disk(...base)} />
        <path className={styles.shade} d={diskShade(...base)} />
      </g>
      <path className={styles.glass} d={disk(...middle)} />
      <path className={styles.eyes} d="M27 46h11v11H27zM58 46h11v11H58z" />
      <g className={styles.cap}>
        <path className={styles.shell} d={disk(...cap)} />
        <path className={styles.shade} d={diskShade(...cap)} />
        <ellipse className={styles.top} cx="48" cy="14" rx="44" ry="9" />
      </g>
    </svg>
  );
}
