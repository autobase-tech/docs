import React, { useEffect, useId, useRef } from 'react';
import Link from '@docusaurus/Link';
import { Logo } from './Logo';
import Menu from './Menu';
import { START_PATH } from './content';
import styles from './styles.module.css';

function statusText({ count, mood }) {
  if (mood === 'alert') return 'Incident in progress. AB-1 is on it.';
  if (count === 0) return 'On duty. Nothing to report.';
  return `${count} incident${count === 1 ? '' : 's'} handled. 0 needed you.`;
}

export default function Header({ incident, isBoardOpen, isMenuOpen, onMenuChange, onHome }) {
  const menuId = useId();
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) onMenuChange(false);
    };
    // Capture phase, so Escape closes the menu before it reaches an open board.
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      onMenuChange(false);
      buttonRef.current?.focus();
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [isMenuOpen, onMenuChange]);

  // Tabbing out would move the focus to something the menu covers.
  const closeOnLeave = ({ relatedTarget }) => {
    if (relatedTarget && !rootRef.current.contains(relatedTarget)) onMenuChange(false);
  };

  return (
    <header ref={rootRef} className={styles.header} onBlur={closeOnLeave}>
      <Link to="/" className={styles.logo} aria-label="Autobase home" onClick={onHome}>
        <Logo className={styles.logoMark} />
        <span>Autobase</span>
      </Link>

      <p className={styles.status} data-mood={incident.mood}>
        <span className={styles.statusDot} aria-hidden="true" />
        {statusText(incident)}
      </p>

      <nav className={styles.nav} aria-label="Main">
        <Link to={START_PATH} className={styles.navStart} data-visible={isBoardOpen || undefined}>Start free</Link>
        <Link to="/pricing">Pricing</Link>
        <Link to="/docs">Docs</Link>
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={isMenuOpen}
          aria-controls={menuId}
          onClick={() => onMenuChange(!isMenuOpen)}
        >
          {isMenuOpen ? 'Close' : 'Menu'}
        </button>
      </nav>

      <Menu id={menuId} isOpen={isMenuOpen} onClose={() => onMenuChange(false)} />
    </header>
  );
}
