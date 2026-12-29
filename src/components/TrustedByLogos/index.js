import React, { useEffect, useRef, useState } from 'react';
import { pinnedLogos, trustedLogos } from '@site/src/trustedLogos';
import styles from './styles.module.css';

const uniqueLogos = trustedLogos.filter(
  (logo, index) => trustedLogos.findIndex((entry) => entry.name === logo.name) === index,
);
const logoLimit = 13;
const logoOffsetKey = 'autobase-trusted-logo-offset';

function getLogoBatch(offset) {
  return uniqueLogos.slice(offset).concat(uniqueLogos.slice(0, offset)).slice(0, logoLimit - pinnedLogos.length);
}

function LogoGrid({ children }) {
  const [logos, setLogos] = useState(() => getLogoBatch(0));
  const hasSelectedBatch = useRef(false);

  useEffect(() => {
    if (uniqueLogos.length < 2 || hasSelectedBatch.current) return;
    hasSelectedBatch.current = true;

    try {
      const storedOffset = Number(window.sessionStorage.getItem(logoOffsetKey));
      const offset = Number.isSafeInteger(storedOffset) && storedOffset >= 0
        ? storedOffset % uniqueLogos.length
        : 0;
      const nextOffset = (offset + 1) % uniqueLogos.length;
      window.sessionStorage.setItem(logoOffsetKey, String(nextOffset));
      setLogos(getLogoBatch(offset));
    } catch {
      // Keep the initial batch when session storage is unavailable.
    }
  }, []);

  return (
    <div className={styles.logoGrid}>
      {/* Keep pinned logos ahead of the rotating entries so mobile also displays them. */}
      {[...pinnedLogos, ...logos].map((sponsor) => {
        const imageClassName = sponsor.square
          ? `${styles.logoImg} ${styles.logoSquareAsset}`
          : styles.logoImg;

        return (
          <a
            key={sponsor.name}
            href={sponsor.href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.logoLink}
            style={sponsor.scale === undefined ? undefined : { '--logo-scale': sponsor.scale }}
            aria-label={sponsor.name}
          >
            <img
              src={sponsor.img}
              alt=""
              className={sponsor.darkImg ? `${imageClassName} ${styles.logoLight}` : imageClassName}
              loading="lazy"
              decoding="async"
            />
            {sponsor.darkImg && (
              <img
                src={sponsor.darkImg}
                alt=""
                className={`${imageClassName} ${styles.logoDark}`}
                loading="lazy"
                decoding="async"
              />
            )}
          </a>
        );
      })}
      {children}
    </div>
  );
}

export default function TrustedByLogos() {
  const dialogRef = useRef(null);
  const dialogTitleRef = useRef(null);
  const emailHref = `mailto:info@autobase.tech?subject=${encodeURIComponent('Autobase customer logo and story')}&body=${encodeURIComponent('Hi Autobase team,\n\nWe use Autobase at [company]. Here is how we use it:\n\n[Your story]\n')}`;
  const addLogoButton = (
    <button type="button" className={styles.addLogo} onClick={() => {
      dialogRef.current?.showModal();
      dialogTitleRef.current?.focus();
    }}>
      <span aria-hidden="true">+</span> <span>Add logo</span>
    </button>
  );

  return (
    <div className={styles.trustedBy}>
      <div className={styles.header}>
        <div className={styles.label}>
          <span className={styles.prompt}>//</span>
          <span>Trusted by teams running Autobase in production</span>
        </div>
      </div>
      <LogoGrid>{addLogoButton}</LogoGrid>
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="add-logo-title"
        aria-describedby="add-logo-description"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className={styles.dialogContent}>
          <button type="button" className={styles.closeDialog} aria-label="Close dialog" onClick={() => dialogRef.current?.close()}>×</button>
          <h2 id="add-logo-title" ref={dialogTitleRef} tabIndex={-1}>Add your logo</h2>
          <p id="add-logo-description">
            Does your company use Autobase and want to see your logo here? Send your logo to <a href="mailto:info@autobase.tech">info@autobase.tech</a> and tell us how you use Autobase. We’d love to hear your story.
          </p>
          <a className={styles.emailButton} href={emailHref}>Email us <span aria-hidden="true">↗</span></a>
        </div>
      </dialog>
    </div>
  );
}
