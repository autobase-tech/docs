import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'autobase-on-duty-motion';
const QUERY = '(prefers-reduced-motion: reduce)';

// 'on' or 'off': the system setting, unless the visitor picked something else in
// the menu. Undefined until scripts run, so that the style sheet decides.
export default function useMotionPreference() {
  const [systemMotion, setSystemMotion] = useState(undefined);
  const [choice, setChoice] = useState(null);

  useEffect(() => {
    const query = window.matchMedia(QUERY);
    const sync = () => setSystemMotion(query.matches ? 'off' : 'on');

    sync();
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === 'on' || stored === 'off') setChoice(stored);
    } catch {
      // Storage can be unavailable in privacy-focused browser modes.
    }

    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const setMotion = useCallback((next) => {
    setChoice(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The choice still applies to this visit.
    }
  }, []);

  return [choice ?? systemMotion, setMotion];
}
