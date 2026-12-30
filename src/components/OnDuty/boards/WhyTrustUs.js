import React, { useEffect, useState } from 'react';
import ThemedImage from '@theme/ThemedImage';
import { formatStars, GITHUB_REPO_URL, useGithubStars } from '@site/src/githubStars';
import { pinnedLogos, trustedLogos } from '@site/src/trustedLogos';
import ExternalArrow from '../../Site/ExternalArrow';
import shared from './shared.module.css';
import styles from './WhyTrustUs.module.css';

// Relative widths that make all logos look equally large: long ones have to be wider,
// heavy ones a bit smaller. Anything new starts in the middle.
const LOGO_WIDTHS = {
  Dexory: 2.35,
  Staffery: 2.5,
  Fera: 1.75,
  Axiom: 2.15,
  'GS Labs': 2.95,
  Edclub: 2.3,
  Optiwise: 2.2,
  'New Byte': 2.3,
  'We-Manage': 1.75,
  'Postgres.AI': 2.6,
  Toncarton: 1.55,
  Asakabank: 2.55,
  CodeFloe: 2.3,
  Awarebuildings: 1.63,
};
const DEFAULT_LOGO_WIDTH = 2.2;

function Stars() {
  return <> <span className={shared.nowrap}>{formatStars(useGithubStars())} stars so far.</span></>;
}

function Reference({ kind, children, href, link }) {
  return (
    <li>
      <span className={styles.kind}>{kind}</span>
      <p>
        {children}{' '}
        <a className={shared.link} href={href} target="_blank" rel="noopener noreferrer">
          {link}<ExternalArrow />
        </a>
      </p>
    </li>
  );
}

export default function WhyTrustUs({ isRequested }) {
  // Logos and the star count wait until somebody asks. Then they are on their way
  // while AB-1 is still below the desk, and the board comes up complete.
  const [isWanted, setIsWanted] = useState(false);

  useEffect(() => {
    if (isRequested) setIsWanted(true);
  }, [isRequested]);

  return (
    <>
      <h3 className={styles.heading}>Trusted by teams running Autobase in production</h3>
      <ul className={styles.logos}>
        {[...pinnedLogos, ...trustedLogos].map(({ name, img, darkImg, href, square }) => (
          <li key={name} data-square={square || undefined} style={{ '--width': LOGO_WIDTHS[name] ?? DEFAULT_LOGO_WIDTH }}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              <ThemedImage alt={name} sources={{ light: img, dark: darkImg ?? img }} loading={isWanted ? 'eager' : 'lazy'} decoding="sync" />
            </a>
          </li>
        ))}
      </ul>

      {/* Not customers' logos: each of these is a different kind of proof. */}
      <ul className={styles.references}>
        <Reference kind="Open source" href={GITHUB_REPO_URL} link="See the repository">
          The automation core has been developed in public since 2019.
          {isWanted && <Stars />}
        </Reference>
        <Reference
          kind="Documentation"
          href="https://docs.cloud.google.com/distributed-cloud/hosted/docs/latest/gdcag/solutions/postgres-db-architecture"
          link="Read the architecture"
        >
          Google Cloud identifies Autobase as the reference automation tool in
          its <span className={shared.nowrap}>air-gapped</span> PostgreSQL architecture.
        </Reference>
        <Reference kind="From a user" href="https://docs.codefloe.com/infrastructure/database/" link="Read their story">
          CodeFloe chose self-hosted Postgres with Autobase over a managed service to keep costs under control.
        </Reference>
        <li>
          <span className={styles.kind}>In their words</span>
          <p>
            “At edclub, we’ve been thrilled with the Autobase project. Vitaliy’s dedication to delivering a robust,
            scalable solution has been instrumental to our infrastructure, and we’re proud to support the continued
            development of this valuable open-source initiative.”{' '}
            <span className={styles.author}>Ramtin Kiany, edclub</span>
          </p>
        </li>
      </ul>
    </>
  );
}
