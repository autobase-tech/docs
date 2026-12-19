import React from 'react';
import Link from '@docusaurus/Link';
import BlackFridayOffer from './BlackFridayOffer';
import TrustedByLogos from '@site/src/components/TrustedByLogos';
import ProofStrip from '@site/src/components/ProofStrip';
import { AUTOBASE_PLANS } from '@site/src/autobasePlans.mjs';
import { talkToUsUrl } from '@site/src/contactLinks';
import styles from './styles.module.css';

const freeClusters = AUTOBASE_PLANS.find((plan) => plan.price === 0).maxClusters;

export default function HeroSection() {
  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={styles.inner}>
        <div className={styles.heroGrid}>
          <div className={styles.copy}>
            <p className={styles.productLabel}><span aria-hidden="true">//</span> Self-hosted database platform</p>
            <h1 id="home-title" className={styles.heading}>
              <span className={styles.accent}>Your data.</span>{' '}
              Your rules.
            </h1>
            <p className={styles.subheading}>
              The simplicity of managed PostgreSQL{' '}
              <span>on your own infrastructure.</span>
            </p>
            <div className={styles.actions}>
              <Link className={`${styles.button} ${styles.primaryButton}`} to="/docs#getting-started">
                Start for Free <span aria-hidden="true">→</span>
              </Link>
              <a className={`${styles.button} ${styles.secondaryButton}`} href={talkToUsUrl}>
                Talk to us
              </a>
            </div>
            <p className={styles.ctaNote}>
              Free for up to {freeClusters} clusters ·{' '}
              <Link to="/pricing">See plans</Link>
            </p>
          </div>
          <BlackFridayOffer />
        </div>

        <TrustedByLogos />
        <a className={styles.reference}
          href="https://docs.cloud.google.com/distributed-cloud/hosted/docs/latest/gdcag/solutions/postgres-db-architecture"
          target="_blank" rel="noopener noreferrer">
          <span><span className={styles.referenceAccent}>Google Cloud</span> documentation identifies Autobase as the reference automation tool in its air-gapped PostgreSQL architecture.</span>
          <span className={styles.referenceLink}>Read the architecture <span aria-hidden="true">↗</span></span>
        </a>
        <a className={styles.reference}
          href="https://docs.codefloe.com/infrastructure/database/"
          target="_blank" rel="noopener noreferrer">
          <span><span className={styles.referenceAccent}>CodeFloe</span> chose self-hosted Postgres with Autobase over a managed service to keep costs under control.</span>
          <span className={styles.referenceLink}>Read their story <span aria-hidden="true">↗</span></span>
        </a>
        <ProofStrip />
        <figure className={styles.testimonial}>
          <blockquote className={styles.testimonialQuote}>
            <p>
              “At edclub, we've been thrilled with the Autobase project. Vitaliy's dedication to
              delivering a robust, scalable solution has been instrumental to our infrastructure, and we're
              proud to support the continued development of this valuable open-source initiative.”
            </p>
          </blockquote>
          <figcaption className={styles.testimonialAttribution}>
            <strong>Ramtin Kiany</strong>
            <span>edclub</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
