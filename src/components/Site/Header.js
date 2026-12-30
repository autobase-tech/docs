import React, { useEffect, useId, useRef } from 'react';
import Link from '@docusaurus/Link';
import { Logo } from './Logo';
import Menu from './Menu';
import { START_PATH } from './links';
import styles from './Header.module.css';

// `status` is the line in the middle, `mood` the color of its light. `hasStart` adds
// "Start free" where the page itself does not show it.
export default function Header({
  status = 'On duty. Nothing to report.', mood = 'calm', hasStart, isMenuOpen, onMenuChange, onHome, isFloating,
}) {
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
    <header ref={rootRef} className={styles.header} data-floating={isFloating || undefined} onBlur={closeOnLeave}>
      <Link to="/" className={styles.logo} aria-label="Autobase home" onClick={onHome}>
        <Logo className={styles.logoMark} />
        <span>Autobase</span>
      </Link>

      <p className={styles.status} data-mood={mood}>
        <span className={styles.statusDot} aria-hidden="true" />
        {status}
      </p>

      <nav className={styles.nav} aria-label="Main">
        <Link to={START_PATH} className={styles.navStart} data-visible={hasStart || undefined}>Start free</Link>
        <Link to="/pricing" isNavLink>Pricing</Link>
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
