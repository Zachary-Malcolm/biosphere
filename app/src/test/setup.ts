import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { usePreferences } from '../state/preferences';

/** Controllable matchMedia stub (jsdom has none). Tests flip `mediaState.reducedMotion` and call `fireMediaChange()`. */
export const mediaState = { reducedMotion: false };
const listeners = new Set<() => void>();
export function fireMediaChange() {
  listeners.forEach((l) => l());
}

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn((query: string) => ({
    get matches() {
      return query.includes('prefers-reduced-motion') ? mediaState.reducedMotion : false;
    },
    media: query,
    onchange: null,
    addEventListener: (_: string, l: () => void) => listeners.add(l),
    removeEventListener: (_: string, l: () => void) => listeners.delete(l),
    addListener: (l: () => void) => listeners.add(l),
    removeListener: (l: () => void) => listeners.delete(l),
    dispatchEvent: () => false,
  })),
});

// jsdom has no WebGL; return null quietly so the app takes its no-WebGL fallback path.
HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as unknown as HTMLCanvasElement['getContext'];

afterEach(() => {
  cleanup();
  mediaState.reducedMotion = false;
  localStorage.clear();
  usePreferences.setState({ motion: 'system' });
});
