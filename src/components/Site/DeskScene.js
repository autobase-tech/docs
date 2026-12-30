import React from 'react';
import AB1, { DeskItems } from '../AB1';
import useGaze from '../AB1/useGaze';
import Title from './Title';
import styles from './DeskScene.module.css';

// The end of a page: AB-1 at the desk that the footer draws. Has to be the last thing
// on the page. `children` are the buttons.
export default function DeskScene({ id, title, line, children }) {
  const { robotRef, lookAt, lookAway } = useGaze();
  const followMouse = (event) => {
    if (event.pointerType === 'mouse') lookAt(event.clientX, event.clientY);
  };

  return (
    <section className={styles.scene} aria-labelledby={id} onPointerMove={followMouse} onPointerLeave={lookAway}>
      <div className={styles.copy}>
        <Title id={id} {...title} />
        <div className={styles.actions}>{children}</div>
      </div>
      <div className={styles.engineer}>
        <p className={styles.speech}>{line}</p>
        <AB1 svgRef={robotRef} service={null} isAway={false} mood="calm" />
        <div className={styles.onDesk}><DeskItems isLaptopOpen /></div>
      </div>
    </section>
  );
}
