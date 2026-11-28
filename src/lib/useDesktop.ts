import { useEffect, useState } from 'react';

/** Vrai sur ordinateur (1024 px et plus) : mise en page ordinateur. */
export function useDesktop() {
  const query = '(min-width: 1024px)';
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const change = () => setOn(m.matches);
    m.addEventListener('change', change);
    return () => m.removeEventListener('change', change);
  }, []);
  return on;
}
