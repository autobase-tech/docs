import React from 'react';
import styles from './styles.module.css';

// Each pain links to the section further down that answers it, in page order.
const pains = [
  {
    title: "Your data can't leave your perimeter.",
    text: 'Compliance, data residency or air-gapped networks rule out public DBaaS.',
    link: {label: 'Where it runs', href: '#where-it-runs'},
  },
  {
    title: 'Your RDS or other cloud database bill keeps growing.',
    text: 'Pay a markup and still get limited access to your own database.',
    link: {label: 'Compare costs', href: '#economics'},
  },
  {
    title: 'Your team spends too much time on databases.',
    text: 'Manual work eats hours, and things still break.',
    link: {label: "What's automated", href: '#automation'},
  },
];

export default function AudienceSection() {
  return (
    <section className={styles.section} aria-labelledby="audience-title">
      <div className={styles.inner}>
        <p className={styles.label}><span aria-hidden="true">//</span> Who it&apos;s for</p>
        <h2 id="audience-title" className={styles.heading}>
          For teams that outgrew managed Postgres,<br />
          or never planned to use it.
        </h2>
        <div className={styles.grid}>
          {pains.map((pain) => (
            <div key={pain.link.href} className={styles.card}>
              <h3>{pain.title}</h3>
              <p>{pain.text}</p>
              <a href={pain.link.href}>
                {pain.link.label} <span aria-hidden="true">↓</span>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
