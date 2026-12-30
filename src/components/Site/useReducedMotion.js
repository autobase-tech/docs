import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

// Whether the system asks for less motion. The style sheet follows the same
// setting on its own; this is for what scripts time and scroll.
export default function useReducedMotion() {
  const [isReduced, setIsReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(QUERY);
    const sync = () => setIsReduced(query.matches);

    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  return isReduced;
}
