import React from 'react';
import clsx from 'clsx';
import { LogoCopy } from '../Site/Logo';
import TrayItem from './TrayItem';
import { AXIS_X, DESK_Y, disk, diskShade, limb, VIEW_BOX } from './geometry';
import styles from './styles.module.css';

const HEAD_RX = 82;
const HEAD_RY = 18;
const headDisk = (top, bottom) => disk(AXIS_X, HEAD_RX, HEAD_RY, top, bottom);

const CAP = headDisk(112, 150);
// Set into the graphite of the head, which frames it on a dark wall.
const VISOR = disk(AXIS_X, HEAD_RX - 3, HEAD_RY - 0.7, 153, 209);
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
        <path className={styles.visorEdge} d={`M${AXIS_X - HEAD_RX + 3} 153a${HEAD_RX - 3} ${HEAD_RY - 0.7} 0 0 0 ${2 * HEAD_RX - 6} 0`} />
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
        <g className={styles.glow}>
          <circle cx={AXIS_X} cy="97" r="31" />
          <circle cx={AXIS_X} cy="97" r="21" />
        </g>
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
      <path className={styles.lanyard} d="M288 283l28 82 28-82" />
      <path className={styles.badgeCard} d="M288 384h56v47a5 5 0 0 1-5 5h-46a5 5 0 0 1-5-5z" />
      <path className={styles.badgeStrip} d="M293 369h46a5 5 0 0 1 5 5v11h-56v-11a5 5 0 0 1 5-5z" />
      <rect className={styles.badgeSlot} x="307" y="374" width="18" height="6" rx="3" />
      <rect className={styles.badgeClip} x="311" y="361" width="10" height="17" rx="2" />
      <LogoCopy x={302} y={391} width={28} />
      <text className={styles.badgeText} x={AXIS_X} y="429">Autobase</text>
    </g>
  );
}

const sleeveTo = (side, elbow) => limb(SHOULDERS[side], elbow, SHOULDERS.radius, 22);

// Upper arm of the jacket: rolled up to the elbow, with a reflective band. The
// light comes from the left, so the right arm is one tone darker, and the left one
// only has a shaded side, and a shadow on the chest, once it is raised.
function Sleeve({ side, elbow, isRaised = false }) {
  const sleeve = sleeveTo(side, elbow);
  const isShaded = side === 'right';
  return (
    <g>
      {isRaised && <path className={styles.shadeSoft} clipPath="url(#ab1-torso)" d={sleeve.wedge(-1.45)} />}
      <path className={isShaded ? styles.shellShade : styles.shell} d={sleeve.outline} />
      <path className={isShaded ? styles.stripeShade : styles.stripe} d={sleeve.ring(0.52, 0.66)} />
      {(isShaded || isRaised) && <path className={styles.shade} d={sleeve.wedge(-0.3)} />}
      <path className={styles.shellDeep} d={sleeve.ring(0.9, 1.01, 1.08)} />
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
      <path className={styles.shellDeep} d={sleeve.ring(0.9, 1.01, 1.08)} />
    </g>
  );
}

function ServingArm({ item, isTrayEmpty, itemsLeft }) {
  return (
    <g>
      <path className={styles.metalLight} d="M76 333h48l-13 18H89z" />
      <Forearm elbow={[180, 392]} wrist={[108, 358]} />
      <circle className={styles.metalDark} cx="100" cy="354" r="12.5" />
      <circle className={styles.metalLight} cx="100" cy="354" r="5" />
      <Sleeve side="left" elbow={[184, 390]} isRaised />
      <g className={styles.tray} data-empty={isTrayEmpty || undefined}>
        <path className={styles.trayRim} d="M14 322v4a86 11 0 0 0 172 0v-4z" />
        <ellipse className={styles.trayTop} cx="100" cy="322" rx="86" ry="11" />
        <ellipse className={styles.trayWell} cx="100" cy="322" rx="70" ry="7.6" />
        <TrayItem key={item} name={item} isGone={isTrayEmpty} left={itemsLeft} />
      </g>
    </g>
  );
}

// The character itself: everything that disappears when AB-1 ducks below the desk.
// `service` is the drawer it serves from, or null while it works at the laptop, and `item`
// the thing on its tray. Of several things, `itemsLeft` are still there.
export default function AB1({ service, item, isTrayEmpty, itemsLeft, isAway, mood, svgRef }) {
  const isServing = service !== null;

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
            {isServing && <Badge key={service} />}
            <Head />
            {isServing ? <ServingArm item={item} isTrayEmpty={isTrayEmpty} itemsLeft={itemsLeft} /> : <TypingArms />}
          </g>
        </g>
      </g>
    </svg>
  );
}

const MUG = [133, 23, 5];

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
      <g transform="translate(22 0)">
        <ellipse className={styles.shadow} cx="133" cy="508" rx="28" ry="5" />
        <path className={styles.steam} d="M126 444c-6-8 6-12 0-22M140 442c-6-8 6-12 0-24" />
        <path className={styles.mugHandle} d="M113 470h-5a9 9 0 0 0-9 9v3a9 9 0 0 0 9 9h5" />
        <path className={styles.mug} d={disk(...MUG, 459, 502)} />
        <path className={styles.mugShade} d={diskShade(...MUG, 459, 502, 0.45)} />
        <ellipse className={styles.mugRim} cx="133" cy="459" rx="23" ry="5" />
        <ellipse className={styles.coffee} cx="133" cy="459.6" rx="19.5" ry="3.4" />
      </g>
      <g>
        <path className={styles.shadow} d="M196 508h240l10 7H186z" />
        <g className={styles.laptopLid}>
          <path className={styles.metalLight} d="M205 361a11 11 0 0 1 11-11h200a11 11 0 0 1 11 11l-5 139H210z" />
          <path className={styles.metalDark} d="M207 362a10 10 0 0 1 10-10h198a10 10 0 0 1 10 10l-5 138H212z" />
          <LogoCopy x={284} y={396} width={64} />
        </g>
        {/* The lid seen edge on, once it is down. */}
        <g className={styles.laptopShut}>
          <rect className={styles.metalDark} x="202" y="493.5" width="228" height="8" rx="3" />
          <path className={styles.metalLight} d="M202 496.5a3 3 0 0 1 3-3h222a3 3 0 0 1 3 3v-1.4H202z" />
        </g>
        <path className={styles.laptopBase} d="M198 499h236v5a6 6 0 0 1-6 6H204a6 6 0 0 1-6-6z" />
        <path className={styles.laptopLip} d="M290 499h52v2a3 3 0 0 1-3 3h-46a3 3 0 0 1-3-3z" />
      </g>
    </svg>
  );
}
