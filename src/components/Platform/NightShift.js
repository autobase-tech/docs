import React from 'react';
import actions from '../Site/actions.module.css';
import Title from '../Site/Title';
import { SIGNATURE_LINE } from '../OnDuty/content';
import DocsLink from './DocsLink';
import styles from './NightShift.module.css';

// What runs without anybody starting it. The hours of the index maintenance and the
// backup are the defaults from the docs.
const LOG = [
  {
    time: '00:00',
    event: 'Index maintenance',
    text: 'Rebuilt the bloated indexes. The tables stayed online.',
    to: '/docs/management/index-maintenance',
  },
  {
    time: '03:00',
    event: 'Backup',
    text: 'Saved to the storage you control.',
    to: '/docs/management/backup',
  },
  {
    time: '04:17',
    event: 'Automatic failover',
    text: 'The primary went down. A replica took over.',
    to: '/docs/overview/architecture#postgresql-cluster',
  },
];

export default function NightShift() {
  return (
    <section id="automation" className={styles.section} aria-labelledby="automation-title">
      <div>
        <Title id="automation-title" first="Go home." second="I’ll stay." />
        <p className={styles.lead}>Some work does not wait for a button. This is what a night looks like.</p>
      </div>

      <div className={styles.report}>
        <p className={styles.caption}><span>Shift report</span> <span>Example</span></p>
        <ol>
          {LOG.map(({ time, event, text, to }) => (
            <li key={time}>
              <time>{time}</time>
              <div>
                <h3><DocsLink className={actions.link} to={to}>{event}</DocsLink></h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className={styles.summary}><span>AB-1</span> <strong>{SIGNATURE_LINE}</strong></p>
      </div>
    </section>
  );
}
