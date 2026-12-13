import { useSyncExternalStore } from 'react';
import { usePreferences } from '../state/preferences';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mql = window.matchMedia(QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

function getSystemPrefersReduced() {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(QUERY).matches;
}

/** Live OS-level setting. */
export function useSystemPrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSystemPrefersReduced, () => false);
}

/** Effective setting: the user's in-app choice wins; 'system' follows the OS. */
export function useReducedMotion() {
  const pref = usePreferences((s) => s.motion);
  const system = useSystemPrefersReducedMotion();
  if (pref === 'reduce') return true;
  if (pref === 'full') return false;
  return system;
}
