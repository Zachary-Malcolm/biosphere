import { useState } from 'react';

/** Probes once whether this browser can create a WebGL context. */
export function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!ctx) return false;
    (ctx as WebGLRenderingContext).getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function useWebGLAvailable() {
  const [available] = useState(detectWebGL);
  return available;
}
