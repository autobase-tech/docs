import React from 'react';
import Link from '@docusaurus/Link';
import { TOPICS } from '../OnDuty/content';
import drawers from './drawers.module.css';
import styles from './PageFooter.module.css';

// AB-1's desk again. The drawers lead to the homepage, where they open. Contacts, the
// theme and the small print are in the menu, as on the homepage.
export default function PageFooter() {
  return (
    <footer className={styles.footer}>
      <nav className={drawers.drawers} aria-label="Ask AB-1">
        {TOPICS.map(({ id, hash, label }) => (
          <Link key={id} to={`/#${hash}`} className={drawers.drawer}>
            <span className={drawers.drawerFace}>
              <span className={drawers.drawerLabel}>{label}</span>
              <span className={drawers.drawerPull} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </nav>
    </footer>
  );
}
