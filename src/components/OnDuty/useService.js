import { useCallback, useEffect, useState } from 'react';

// How long AB-1 needs to get below the desk. Keep in step with the duck
// transition in AB1/styles.module.css.
const DUCK_MS = 300;

// AB-1 can only show one thing at a time. `requested` is what the visitor asked
// for, `shown` is what AB-1 has in hand (null: it is back at the laptop). While
// they differ, AB-1 is below the desk swapping one for the other.
export default function useService(isMotionReduced) {
  const [requested, setRequested] = useState(null);
  const [shown, setShown] = useState(null);

  useEffect(() => {
    if (requested === shown) return undefined;

    if (isMotionReduced) {
      setShown(requested);
      return undefined;
    }

    const timer = window.setTimeout(() => setShown(requested), DUCK_MS);
    return () => window.clearTimeout(timer);
  }, [requested, shown, isMotionReduced]);

  // Skips the trip, for example when the page opens on a link to a topic.
  const present = useCallback((topic) => {
    setRequested(topic);
    setShown(topic);
  }, []);

  return {
    requested, shown, isAway: requested !== shown, request: setRequested, present,
  };
}
