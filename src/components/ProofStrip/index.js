import React from 'react';
import Link from '@docusaurus/Link';
import {GITHUB_REPO_URL, formatStars, useGithubStars} from '@site/src/githubStars';
import styles from './styles.module.css';

// Autobase was initially released Oct 8, 2019 (JavaScript months are zero-based).
const INITIAL_RELEASE = Date.UTC(2019, 9, 8);
const YEAR_MS = 365.25 * 24 * 60 * 60 * 1000;

function getProductionYears() {
  return Math.floor((Date.now() - INITIAL_RELEASE) / YEAR_MS);
}

function ProofItem({value, label, href}) {
  const content = (
    <>
      <span className={styles.value}>{value}</span>
      <span className={styles.label}>{label}</span>
    </>
  );

  if (!href) {
    return (
      <li className={styles.item}>
        <div className={styles.body}>{content}</div>
      </li>
    );
  }

  const isExternal = href.startsWith('http');

  return (
    <li className={styles.item}>
      <Link
        className={`${styles.body} ${styles.link}`}
        to={href}
        {...(isExternal ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
      >
        {content}
      </Link>
    </li>
  );
}

export default function ProofStrip() {
  const githubStars = useGithubStars();

  return (
    <section className={styles.strip} aria-labelledby="proof-strip-title">
      <h2 id="proof-strip-title" className="landing-sr-only">Autobase in numbers</h2>
      <ul className={styles.list}>
        <ProofItem
          value={formatStars(githubStars)}
          label="GitHub stars · open source"
          href={GITHUB_REPO_URL}
        />
        <ProofItem
          value={`${getProductionYears()}+ years`}
          label="in production since 2019"
        />
        <ProofItem
          value="500+"
          label="PostgreSQL extensions"
          href="/docs/extensions/list"
        />
        <ProofItem
          value="10-15 min"
          label="not hours of manual setup"
        />
        <ProofItem
          value="No K8s"
          label="runs on plain Linux"
        />
      </ul>
    </section>
  );
}
