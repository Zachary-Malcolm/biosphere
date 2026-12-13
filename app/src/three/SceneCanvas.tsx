import type { ReactNode } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface SceneCanvasProps {
  /** Accessible name for the 3D region. */
  label: string;
  /** Text alternative describing what the scene shows. */
  description: string;
  camera?: { position: [number, number, number]; fov?: number };
  children: ReactNode;
}

/**
 * The one place a WebGL renderer is created. Owns DPR clamping, tone mapping, local clipping
 * and the render loop policy: with reduced motion the loop renders only on demand.
 * R3F disposes the renderer and the scene graph's resources when this unmounts.
 */
export function SceneCanvas({ label, description, camera, children }: SceneCanvasProps) {
  const reduced = useReducedMotion();
  return (
    <div className="scene-canvas" role="img" aria-label={label} style={{ position: 'absolute', inset: 0 }}>
      <p className="sr-only">{description}</p>
      <Canvas
        dpr={[1, 1.75]}
        frameloop={reduced ? 'demand' : 'always'}
        camera={{ position: camera?.position ?? [0, 4, 28], fov: camera?.fov ?? 40, near: 0.05, far: 200 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
        }}
      >
        <color attach="background" args={['#060a14']} />
        {children}
      </Canvas>
    </div>
  );
}
