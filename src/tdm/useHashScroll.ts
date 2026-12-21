import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Scrolls to the section named in the address (#kidney…). Runs after Layout has scrolled to the top. */
export function useHashScroll() {
  const { hash, key } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(id);
  }, [hash, key]);
}
