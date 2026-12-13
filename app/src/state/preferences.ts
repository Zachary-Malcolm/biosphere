import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** 'system' follows prefers-reduced-motion; the others override it. */
export type MotionPreference = 'system' | 'reduce' | 'full';

interface PreferencesState {
  motion: MotionPreference;
  setMotion: (motion: MotionPreference) => void;
}

export const PREFERENCES_STORAGE_KEY = 'biosphere.preferences';

// Stored only in this browser (localStorage). No personal data, no network.
export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      motion: 'system',
      setMotion: (motion) => set({ motion }),
    }),
    { name: PREFERENCES_STORAGE_KEY, version: 1 },
  ),
);
