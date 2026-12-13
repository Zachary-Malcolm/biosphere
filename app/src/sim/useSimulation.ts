import { useEffect, useState, useSyncExternalStore } from 'react';
import type { EducationalModel } from './contract';
import { SimRuntime, type RuntimeOptions } from './runtime';

/**
 * Owns one SimRuntime for the component's lifetime and drives it from animation frames.
 * The returned snapshot updates at most ~10 times per second (plus once per control action),
 * so React never re-renders every frame. 3D scenes read `runtime.getState()` inside their own frame loop.
 */
export function useSimulation<S, P extends object, O extends object>(
  model: EducationalModel<S, P, O>,
  options: RuntimeOptions<P>,
) {
  // Created once; later option changes go through runtime methods (setParameters, reset…).
  const [runtime] = useState(() => new SimRuntime(model, options));

  useEffect(() => {
    runtime.start();
    return () => runtime.stop();
  }, [runtime]);

  const snapshot = useSyncExternalStore(runtime.subscribe, runtime.getSnapshot, runtime.getSnapshot);
  return { runtime, snapshot };
}
