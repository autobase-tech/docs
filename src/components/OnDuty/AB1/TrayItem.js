import React from 'react';
import { disk } from './geometry';
import styles from './styles.module.css';

// Every model stands on the tray: centred on x = 100, base at y = 324.

function MiniNode({ x, y, isPrimary }) {
  return (
    <g>
      <path className={isPrimary ? styles.shell : styles.metal} d={disk(x, 21, 5.5, y - 44, y - 5)} />
      <path className={styles.glass} d={disk(x, 21, 5.5, y - 31, y - 19)} />
      <path className={isPrimary ? styles.shellShade : styles.metalDark} d={`M${x + 11} ${y - 44}v44a21 5.5 0 0 0 10-5v-39z`} opacity="0.55" />
      <ellipse className={isPrimary ? styles.shellTop : styles.metalLight} cx={x} cy={y - 44} rx="21" ry="5.5" />
      <path className={styles.iris} d={`M${x - 10} ${y - 22}h5v5h-5zM${x + 4} ${y - 22}h5v5h-5z`} />
    </g>
  );
}

function Cluster() {
  return (
    <g>
      <path className={styles.modelLink} d="M100 276v-38H52v36M100 238h48v36" />
      <MiniNode x={52} y={318} />
      <MiniNode x={148} y={318} />
      <MiniNode x={100} y={325} isPrimary />
    </g>
  );
}

function Calculator() {
  return (
    <g>
      <path className={styles.paper} d="M82 250V196q0-9 9-9h34q-8 2-8 11v52z" />
      <path className={styles.paperShade} d="M125 187q9 0 9 10h-17q0-10 8-10z" />
      <path className={styles.paperInk} d="M89 204h18M89 212h22M89 220h14M89 228h22M89 236h18" />
      <path className={styles.metalDark} d="M66 252a7 7 0 0 1 7-7h54a7 7 0 0 1 7 7v70a5 5 0 0 1-5 5H71a5 5 0 0 1-5-5z" />
      <path className={styles.metal} d="M66 252a7 7 0 0 1 7-7h46v82H71a5 5 0 0 1-5-5z" />
      <rect className={styles.glass} x="73" y="253" width="54" height="17" rx="2" />
      {/* "LESS", in seven-segment digits. */}
      <path className={styles.digits} d="M84 257v9h7M102 257h-7v9h7M95 261.5h6M113 257h-7v4.5h7v4.5h-7M124 257h-7v4.5h7v4.5h-7" />
      {[0, 1, 2].map((row) => [0, 1, 2, 3].map((column) => (
        <rect
          key={`${row}-${column}`}
          className={column === 3 ? styles.shell : styles.key}
          x={73 + column * 14.2}
          y={277 + row * 15}
          width="11.4"
          height="10"
          rx="2"
        />
      )))}
    </g>
  );
}

function Globe() {
  return (
    <g>
      <path className={styles.metalDark} d="M74 325a26 5 0 0 1 52 0a26 5 0 0 1-52 0z" />
      <path className={styles.globeStand} d="M100 322v-12M128 220a48 48 0 1 1-60 74" />
      <circle className={styles.globe} cx="100" cy="258" r="42" />
      <path className={styles.globeShade} d="M100 216a42 42 0 0 1 0 84a56 56 0 0 0 0-84z" />
      <clipPath id="ab1-globe"><circle cx="100" cy="258" r="42" /></clipPath>
      <path className={styles.globeGrid} clipPath="url(#ab1-globe)" d="M58 258h84M58 237h84M58 279h84M100 216v84M100 216c-26 20-26 64 0 84M100 216c26 20 26 64 0 84" />
      <circle className={styles.shell} cx="84" cy="243" r="5" />
      <circle className={styles.shell} cx="118" cy="254" r="5" />
      <circle className={styles.shell} cx="96" cy="279" r="5" />
    </g>
  );
}

function References() {
  return (
    <g>
      <path className={styles.shellDeep} d="M48 250h34l8 9h62l-3 66H51z" />
      <path className={styles.paper} d="M56 240h84v80H56z" transform="rotate(-3 98 280)" />
      <path className={styles.paper} d="M58 246h84v76H58z" transform="rotate(2 100 284)" />
      <path className={styles.paperInk} d="M66 256h40M66 263h54" />
      <path className={styles.shell} d="M46 268h108l-4 57H50z" />
      <path className={styles.shellShade} d="M124 268h30l-4 57h-26z" />
      <rect className={styles.paper} x="64" y="282" width="46" height="24" rx="2" />
      <path className={styles.paperInk} d="M71 291h32M71 298h20" />
      <circle className={styles.metalDark} cx="131" cy="296" r="10" />
      <path className={styles.seal} d="M126.5 296l3.2 3.4 6-6.6" />
    </g>
  );
}

const items = {
  how: Cluster,
  savings: Calculator,
  where: Globe,
  trust: References,
};

export default function TrayItem({ name }) {
  const Item = items[name];
  return Item ? <Item /> : null;
}
