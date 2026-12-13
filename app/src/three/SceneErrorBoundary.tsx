import { Component, type ReactNode } from 'react';

/** Catches failures while creating or rendering a 3D scene (e.g. a lost or refused WebGL context). */
export class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    // No personal data: log the error locally only.
    console.warn('[BIOSPHERE] 3D scene failed', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
