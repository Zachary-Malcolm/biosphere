import { act, renderHook } from '@testing-library/react';
import { useReducedMotion } from './useReducedMotion';
import { PREFERENCES_STORAGE_KEY, usePreferences } from '../state/preferences';
import { fireMediaChange, mediaState } from '../test/setup';

describe('useReducedMotion', () => {
  it('follows the OS setting by default', () => {
    mediaState.reducedMotion = true;
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(true);
  });

  it('updates live when the OS setting changes', () => {
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
    act(() => {
      mediaState.reducedMotion = true;
      fireMediaChange();
    });
    expect(result.current).toBe(true);
  });

  it('lets the user force full motion even when the OS asks for reduced motion', () => {
    mediaState.reducedMotion = true;
    const { result } = renderHook(() => useReducedMotion());
    act(() => usePreferences.getState().setMotion('full'));
    expect(result.current).toBe(false);
  });

  it('lets the user force reduced motion', () => {
    const { result } = renderHook(() => useReducedMotion());
    act(() => usePreferences.getState().setMotion('reduce'));
    expect(result.current).toBe(true);
  });

  it('persists the override in localStorage only', () => {
    act(() => usePreferences.getState().setMotion('reduce'));
    const stored = JSON.parse(localStorage.getItem(PREFERENCES_STORAGE_KEY) ?? '{}');
    expect(stored.state).toEqual({ motion: 'reduce' });
  });
});
