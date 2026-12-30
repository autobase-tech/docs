import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useLocation } from '@docusaurus/router';
import { useColorMode } from '@docusaurus/theme-common';
import OriginalFooter from '@theme-original/Footer';
import styles from './styles.module.css';

const socialLinks = [
  { label: 'GitHub', href: 'https://github.com/autobase-tech/' },
  { label: 'X', href: 'https://x.com/autobase_tech' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/autobasetech/' },
  { label: 'YouTube', href: 'https://youtube.com/@autobasetech' },
  { label: 'Telegram', href: 'https://t.me/pavel_kovcheg' },
  { label: 'Email', href: 'mailto:info@autobase.tech' },
  { label: 'Support', href: '/docs/support' },
];

function normalizePath(pathname) {
  if (!pathname || pathname === '/') {
    return '/';
  }

  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export default function Footer(props) {
  const { pathname } = useLocation();
  const { colorModeChoice, setColorMode } = useColorMode();
  const platformPath = useBaseUrl('/platform');
  const pricingPath = useBaseUrl('/pricing');
  const blackFridayPath = useBaseUrl('/black-friday');
  const normalizedPath = normalizePath(pathname);
  const isLandingFooter =
    normalizedPath === normalizePath(platformPath) ||
    normalizedPath === normalizePath(pricingPath) ||
    normalizedPath === normalizePath(blackFridayPath);
  const colorModeLabel = colorModeChoice ?? 'system';
  const isSystemColorMode = colorModeChoice == null;
  const nextColorModeChoice =
    isSystemColorMode ? 'light' : colorModeChoice === 'light' ? 'dark' : null;
  const nextColorModeLabel = nextColorModeChoice ?? 'system';

  if (!isLandingFooter) {
    return <OriginalFooter {...props} />;
  }

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>

        <div className={styles.divider} />

        <div className={styles.logoRow}>
          <div className={styles.logoMark}>
            <img src="/img/footer/logo-icon.svg" alt="" aria-hidden="true" width={40} height={35} />
            <span className={styles.logoText}>Autobase</span>
          </div>

          <button
            type="button"
            className={styles.themeToggle}
            onClick={() => setColorMode(nextColorModeChoice)}
            aria-label={`Theme mode: ${colorModeLabel}. Switch to ${nextColorModeLabel}.`}
          >
            <span className={styles.themePrompt}>&gt;</span>
            <span>{colorModeLabel}</span>
          </button>
        </div>

        <nav className={styles.socialLinks} aria-label="Contact links">
          {socialLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={styles.socialLink}
              target={link.href.startsWith('http') ? '_blank' : undefined}
              rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <p className={styles.copyright}>
          Copyright © 2019 - 2026. All rights reserved.
        </p>

        <p className={styles.legal}>
          Payments are processed by NovaBridge Tech OÜ, which acts as the authorized payment and billing partner for Autobase.<br />
          NovaBridge Tech OÜ. Reg. nr 17390133 · Võru tn 11, Lasnamäe linnaosa, Tallinn 13612, Harjumaa, Estonia
        </p>

      </div>
    </footer>
  );
}
