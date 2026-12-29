import React from 'react';
import clsx from 'clsx';
import TrayItem from './TrayItem';
import { AXIS_X, DESK_Y, disk, limb, VIEW_BOX } from './geometry';
import styles from './styles.module.css';

const HEAD_RX = 82;
const HEAD_RY = 18;
const headDisk = (top, bottom) => disk(AXIS_X, HEAD_RX, HEAD_RY, top, bottom);

const CAP = headDisk(112, 150);
const VISOR = headDisk(153, 210);
const JAW = headDisk(213, 244);
// The shoulders are the round starts of the arms, so that the outline stays smooth
// in every pose.
const SHOULDERS = { left: [240, 328], right: [392, 328], radius: 25 };
const TORSO = 'M215 328A25 25 0 0 1 225.7 307.5C237.2 299.5 262 283.6 282 281H350C370 283.6 394.8 299.5 406.3 307.5A25 25 0 0 1 417 328L422 560H210Z';

function Eye({ x, isWinking }) {
  return (
    <g className={clsx(isWinking && styles.winking)}>
      <rect className={styles.iris} x={x - 11.5} y="183" width="23" height="28" rx="5" />
      <g className={styles.eyelid}>
        <rect className={clsx(styles.glass, styles.blink)} x={x - 16} y="150" width="32" height="37" />
      </g>
    </g>
  );
}

function Head() {
  return (
    <g className={styles.head}>
      <rect className={styles.metalDark} x="223" y="169" width="18" height="44" rx="6" />
      <rect className={styles.metalDark} x="391" y="169" width="18" height="44" rx="6" />
      <path className={styles.metalLight} d="M226 180h4v22h-4zM402 180h4v22h-4z" />

      {/* The whole stack in graphite: it shows through the two joints. */}
      <path className={styles.metalDark} d={headDisk(116, 240)} />

      <path className={styles.shell} d={JAW} />
      <g clipPath="url(#ab1-jaw)">
        <rect className={styles.shellLight} x="246" y="200" width="12" height="80" />
        <rect className={styles.shellShade} x="356" y="200" width="60" height="80" />
        <rect className={styles.shellDeep} x="386" y="200" width="20" height="80" />
        <g className={styles.turnSlow}>
          <path className={clsx(styles.slot, styles.spinBack)} d="M302 243v9M311 243.6v9M321 243.6v9M330 243v9" />
        </g>
      </g>

      <path className={styles.glass} d={VISOR} />
      <g clipPath="url(#ab1-visor)">
        <g className={styles.turn}>
          <g className={styles.reading}>
            <Eye x={286} />
            <Eye x={346} isWinking />
          </g>
        </g>
        <path className={styles.reflection} d="M262 140h34l-44 100h-34zM306 140h10l-44 100h-10z" />
        <path className={styles.visorEdge} d={`M234 153A${HEAD_RX} ${HEAD_RY} 0 0 0 398 153`} />
      </g>

      <path className={styles.shell} d={CAP} />
      <g clipPath="url(#ab1-cap)">
        <rect className={styles.shellLight} x="246" y="100" width="12" height="80" />
        <rect className={styles.shellShade} x="356" y="100" width="60" height="80" />
        <rect className={styles.shellDeep} x="386" y="100" width="20" height="80" />
        <g className={styles.turnSlow}>
          <g className={styles.spin}>
            <text className={styles.decal} x="268" y="156" transform="rotate(4 268 156)">AB-1</text>
          </g>
        </g>
      </g>
      <ellipse className={styles.shellTop} cx={AXIS_X} cy="112" rx={HEAD_RX} ry={HEAD_RY} />
      <ellipse className={styles.groove} cx={AXIS_X} cy="112" rx="60" ry="12.5" />

      {/* Signal lamp: dark while nothing happens. */}
      <g>
        <circle className={styles.alarm} cx={AXIS_X} cy="96" r="13" />
        <path className={styles.metalDark} d="M298 111v-5h36v5a18 5 0 0 1-36 0z" />
        <ellipse className={styles.metal} cx={AXIS_X} cy="106" rx="18" ry="5" />
        <path className={styles.lens} d="M305 105v-9a11 9 0 0 1 22 0v9a11 3.2 0 0 1-22 0z" />
        <path className={styles.lensGlint} d="M310 101v-5a5 5 0 0 1 3-4" />
      </g>
    </g>
  );
}

function Torso() {
  return (
    <g>
      <rect className={styles.metalDark} x="290" y="244" width="52" height="50" />
      <path className={styles.metalLight} d="M290 266h52v3h-52zM290 274h52v3h-52z" />

      <path className={styles.shell} d={TORSO} />
      <g clipPath="url(#ab1-torso)">
        <path className={styles.shellShade} d="M362 270h78v300h-63z" />
        <path className={styles.stripe} d="M200 448h240v15H200z" />
        <path className={styles.stripeShade} d="M370.9 448H440v15h-68.4z" />
        <path className={styles.seam} d="M316 336v230" />
      </g>

      {/* Collar */}
      <path className={styles.metalDark} d="M281 281h70l-35 58z" />
      <path className={styles.shellLight} d="M281 279l35 60-19 13-33-63z" />
      <path className={styles.shellDeep} d="M351 279l-35 60 19 13 33-63z" />
    </g>
  );
}

function Badge() {
  return (
    <g className={styles.badge}>
      <path className={styles.lanyard} d="M288 283l28 94 28-94" />
      <rect className={styles.metalLight} x="309" y="372" width="14" height="9" rx="2" />
      <path className={styles.paper} d="M289 392h54v50a4 4 0 0 1-4 4h-46a4 4 0 0 1-4-4z" />
      <path className={styles.shell} d="M289 384a4 4 0 0 1 4-4h46a4 4 0 0 1 4 4v9h-54z" />
      <path className={styles.metalDark} d={disk(AXIS_X, 11, 3, 403, 419)} />
      <ellipse className={styles.metalLight} cx={AXIS_X} cy="403" rx="11" ry="3" />
      <path className={styles.iris} d="M309.5 412h4v3h-4zM318.5 412h4v3h-4z" />
      <text className={styles.badgeText} x={AXIS_X} y="439">AB-1</text>
    </g>
  );
}

const sleeveTo = (side, elbow) => limb(SHOULDERS[side], elbow, SHOULDERS.radius, 22);

// Upper arm of the jacket: rolled up to the elbow, with a reflective band. The
// light comes from the left, so the right arm is one tone darker.
function Sleeve({ side, elbow }) {
  const sleeve = sleeveTo(side, elbow);
  const isShaded = side === 'right';
  return (
    <g>
      {!isShaded && (
        <g clipPath="url(#ab1-torso)">
          <path className={styles.contact} d={sleeve.outline} transform="translate(5 4)" />
        </g>
      )}
      <path className={isShaded ? styles.shellShade : styles.shell} d={sleeve.outline} />
      <path className={isShaded ? styles.shellDeep : styles.shellShade} d={sleeve.shade(-0.45)} />
      <path className={isShaded ? styles.stripeShade : styles.stripe} d={sleeve.ring(0.52, 0.66)} />
      <path className={isShaded ? styles.stripeDeep : styles.stripeShade} d={sleeve.ring(0.52, 0.66, -0.45, -1)} />
      <path className={styles.shellDeep} d={sleeve.ring(0.9, 1.01, 1.08, -1.08)} />
    </g>
  );
}

function Forearm({ elbow, wrist }) {
  const forearm = limb(elbow, wrist, 17, 13);
  return (
    <g>
      <path className={styles.metal} d={forearm.outline} />
      <path className={styles.metalDark} d={forearm.shade(-0.3)} />
      <path className={styles.metalLight} d={forearm.ring(0.8, 0.9)} />
    </g>
  );
}

function TypingArms() {
  return (
    <>
      <g className={styles.armLeft}>
        <Forearm elbow={[202, 420]} wrist={[274, 482]} />
        <Sleeve side="left" elbow={[204, 418]} />
      </g>
      <g className={styles.armRight}>
        <Forearm elbow={[430, 420]} wrist={[358, 482]} />
        <Sleeve side="right" elbow={[428, 418]} />
      </g>
    </>
  );
}

// Kept behind the back while serving, in the shadow of the torso.
function BackArm() {
  const sleeve = sleeveTo('right', [430, 412]);
  return (
    <g>
      <Forearm elbow={[431, 415]} wrist={[356, 446]} />
      <path className={styles.shellDeep} d={sleeve.outline} />
      <path className={styles.stripeDeep} d={sleeve.ring(0.52, 0.66)} />
      <path className={styles.shellDeep} d={sleeve.ring(0.9, 1.01, 1.08, -1.08)} />
    </g>
  );
}

function ServingArm({ item }) {
  return (
    <g>
      <path className={styles.metalLight} d="M78 334h46l-11 17H92z" />
      <path className={styles.metalDark} d="M92 351h21l-3 8H96z" />
      <Forearm elbow={[180, 392]} wrist={[106, 356]} />
      <Sleeve side="left" elbow={[184, 390]} />
      <g className={styles.tray}>
        <path className={styles.trayRim} d="M14 322v4a86 11 0 0 0 172 0v-4z" />
        <ellipse className={styles.trayTop} cx="100" cy="322" rx="86" ry="11" />
        <ellipse className={styles.trayWell} cx="100" cy="322" rx="70" ry="7.6" />
        <TrayItem name={item} />
      </g>
    </g>
  );
}

// The character itself: everything that disappears when AB-1 ducks below the desk.
export default function AB1({ item, isAway, mood, svgRef }) {
  const isServing = item !== null;

  return (
    <svg
      ref={svgRef}
      className={styles.robot}
      viewBox={VIEW_BOX}
      data-away={isAway || undefined}
      data-serving={isServing || undefined}
      data-mood={mood}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id="ab1-desk"><rect x="-600" y="-600" width="1800" height={600 + DESK_Y} /></clipPath>
        <clipPath id="ab1-cap"><path d={CAP} /></clipPath>
        <clipPath id="ab1-visor"><path d={VISOR} /></clipPath>
        <clipPath id="ab1-jaw"><path d={JAW} /></clipPath>
        <clipPath id="ab1-torso"><path d={TORSO} /></clipPath>
      </defs>
      <g clipPath="url(#ab1-desk)">
        <g className={styles.body}>
          <g className={styles.breath}>
            {isServing && <BackArm />}
            <Torso />
            {isServing && <Badge key={item} />}
            <Head />
            {isServing ? <ServingArm item={item} /> : <TypingArms />}
          </g>
        </g>
      </g>
    </svg>
  );
}

// Things that stay on the desk in front of AB-1.
export function DeskItems({ isLaptopOpen }) {
  return (
    <svg
      className={styles.deskItems}
      viewBox={VIEW_BOX}
      data-laptop={isLaptopOpen ? 'open' : 'closed'}
      aria-hidden="true"
      focusable="false"
    >
      <g>
        <path className={styles.shadow} d="M107 507h52l7 6h-66z" />
        <path className={styles.steam} d="M126 446c-6-8 6-12 0-22M140 444c-6-8 6-12 0-24" />
        <path className={styles.mugHandle} d="M114 470h-6a9 9 0 0 0-9 9v3a9 9 0 0 0 9 9h6" />
        <path className={styles.mug} d="M110 458h46v44a8 8 0 0 1-8 8h-30a8 8 0 0 1-8-8z" />
        <path className={styles.mugShade} d="M145 458h11v44a8 8 0 0 1-8 8h-5z" />
        <text className={styles.mugText} x="128" y="490">YOU</text>
      </g>
      <g>
        <path className={styles.shadow} d="M192 508h248l10 7H182z" />
        <g className={styles.laptopLid}>
          <path className={styles.laptopEdge} d="M205 361a11 11 0 0 1 11-11h200a11 11 0 0 1 11 11l-5 139H210z" />
          <path className={styles.laptopBack} d="M207 362a10 10 0 0 1 10-10h198a10 10 0 0 1 10 10l-5 138H212z" />
          <image href="/img/navbar/logo-icon.svg" x="284" y="396" width="64" height="56" />
        </g>
        <path className={styles.laptopBase} d="M198 499h236v5a6 6 0 0 1-6 6H204a6 6 0 0 1-6-6z" />
        <path className={styles.laptopLip} d="M290 499h52v2a3 3 0 0 1-3 3h-46a3 3 0 0 1-3-3z" />
      </g>
    </svg>
  );
}
