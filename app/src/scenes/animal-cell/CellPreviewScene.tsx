import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { SceneCanvas } from '../../three/SceneCanvas';
import { FitCamera } from '../../three/FitCamera';
import { createFresnelMaterial } from '../../three/materials/fresnel';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const CELL_R = 10; // 1 unit = 1 µm; ~20 µm illustrative cell
const CELL_FLAT = 0.82;

function membraneGeometry() {
  const g = new THREE.SphereGeometry(1, 128, 80);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const s =
      (1 + 0.035 * Math.sin(3 * v.x + 1.3) * Math.cos(2 * v.z) + 0.02 * Math.sin(5 * v.y + 0.7)) * CELL_R;
    p.setXYZ(i, v.x * s, v.y * s * CELL_FLAT, v.z * s);
  }
  g.computeVertexNormals();
  return g;
}

function Membrane() {
  const reduced = useReducedMotion();
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(() => membraneGeometry(), []);
  const material = useMemo(() => createFresnelMaterial('#8fd3ff'), []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((_, dt) => {
    if (reduced || !group.current) return;
    group.current.rotation.y += Math.min(dt, 0.1) * 0.08;
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry} material={material} />
    </group>
  );
}

export default function CellPreviewScene() {
  return (
    <>
      <SceneCanvas
        label="3D preview of an animal cell membrane (illustrative)"
        description="A translucent, slightly flattened sphere about 20 micrometres across representing the plasma membrane of an animal cell. The organelles inside are not shown yet."
        camera={{ position: [10, 6, 26] }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[12, 18, 10]} intensity={1.4} />
        <Membrane />
        <FitCamera radius={CELL_R * 1.04} />
      </SceneCanvas>
      <div className="scale-badge">Illustrative · cell ≈ 20 µm across</div>
    </>
  );
}
