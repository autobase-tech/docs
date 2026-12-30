import React from 'react';
import { disk, diskShade } from './geometry';
import styles from './styles.module.css';

// Every model stands on the tray: centred on x = 100, base at y = 324.

// A single node: the board next to it already shows the whole cluster.
// Grey like a replica there, because orange stands for the primary.
const NODE = [100, 38, 8];

function DatabaseNode() {
  return (
    <g className={styles.node}>
      <path className={styles.nodeShell} d={disk(...NODE, 239, 316)} />
      <path className={styles.nodeShade} d={diskShade(...NODE, 239, 316)} />
      <path className={styles.glass} d={disk(...NODE, 262, 289)} />
      <ellipse className={styles.nodeTop} cx="100" cy="239" rx="38" ry="8" />
      <path className={styles.iris} d="M81 277h11v11H81zM108 277h11v11h-11z" />
    </g>
  );
}

// A pile of databases, from the bottom up. AB-1 hands out the top ones first.
const PILE = [[58, 324], [100, 324], [142, 324], [79, 286], [121, 286], [100, 248]];

function Pile({ left = PILE.length }) {
  return PILE.map(([x, y], index) => (
    <g key={`${x} ${y}`} className={styles.item} data-gone={index >= left || undefined}>
      <g transform={`translate(${x - 50} ${y - 162}) scale(0.5)`}><DatabaseNode /></g>
    </g>
  ));
}

// The dropped table, caught.
function Table() {
  return (
    <g transform="rotate(-5 100 290)">
      <path className={styles.sheet} d="M54 255h92v68H54z" />
      <path className={styles.metalDark} d="M54 255h92v19H54z" />
      <text className={styles.tableName} x="61" y="269">orders</text>
      <path className={styles.tableGrid} d="M54 290.5h92M54 306.5h92M84 274v49M115 274v49" />
      <path className={styles.paperInk} d="M60 282.500h14M91 282.500h17M122 282.500h13M60 298.500h17M91 298.500h11M122 298.500h16M60 314.500h12M91 314.500h15M122 314.500h14" />
    </g>
  );
}

function Parcel() {
  return (
    <g>
      <path className={styles.sheet} d="M60 324v-61h80v61z" />
      <path className={styles.sheetBack} d="M60 263l12-13h78l-10 13z" />
      <path className={styles.parcelSide} d="M140 263l10-13v61l-10 13z" />
      <path className={styles.shell} d="M93 263l10-13h13l-9 13v15H93z" />
      <text className={styles.parcelText} x="100" y="307">18.2</text>
    </g>
  );
}

function Calculator() {
  return (
    <g>
      <path className={styles.sheet} d="M82 250V196q0-9 9-9h34q-8 2-8 11v52z" />
      <path className={styles.sheetBack} d="M125 187q9 0 9 10h-17q0-10 8-10z" />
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
      <path className={styles.sheetBack} d="M56 240h84v80H56z" transform="rotate(-3 98 280)" />
      <path className={styles.sheet} d="M58 246h84v76H58z" transform="rotate(2 100 284)" />
      <path className={styles.paperInk} d="M66 256h40M66 263h54" />
      <path className={styles.shell} d="M46 268h108l-4 57H50z" />
      <path className={styles.shellShade} d="M124 268h30l-4 57h-26z" />
      <rect className={styles.label} x="64" y="282" width="46" height="24" rx="2" />
      <path className={styles.paperInk} d="M71 291h32M71 298h20" />
      <circle className={styles.sealDisk} cx="131" cy="296" r="10" />
      <path className={styles.seal} d="M126.5 296l3.2 3.4 6-6.6" />
    </g>
  );
}

// By the sheet it comes with.
const items = {
  failover: DatabaseNode,
  backups: Table,
  upgrades: Parcel,
  scaling: DatabaseNode,
  savings: Calculator,
  where: Globe,
  trust: References,
};

// Things move between the tray and the board next to it: `isGone` is the end at the board.
// Of the pile, `left` things are still on the tray.
export default function TrayItem({ name, isGone, left }) {
  if (name === 'overview') return <Pile left={left} />;
  const Item = items[name];
  return <g className={styles.item} data-gone={isGone || undefined}><Item /></g>;
}
