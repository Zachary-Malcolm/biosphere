import { useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';

/** Camera distance at which a sphere of `radius` fits both the vertical and horizontal field of view. */
export function fitDistance(radius: number, fovDeg: number, aspect: number, margin = 1.12) {
  const vFov = THREE.MathUtils.degToRad(fovDeg);
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
  return (radius * margin) / Math.sin(Math.min(vFov, hFov) / 2);
}

/**
 * Keeps a bounding sphere in view whatever the canvas aspect ratio (look-dev finding #9).
 * Preserves the camera's viewing direction; reruns on resize.
 */
export function FitCamera({
  radius,
  target = [0, 0, 0],
  margin,
}: {
  radius: number;
  target?: [number, number, number];
  margin?: number;
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const [tx, ty, tz] = target;

  useLayoutEffect(() => {
    const t = new THREE.Vector3(tx, ty, tz);
    const dir = camera.position.clone().sub(t).normalize();
    const d = fitDistance(radius, camera.fov, size.width / Math.max(size.height, 1), margin);
    camera.position.copy(t).addScaledVector(dir, d);
    camera.lookAt(t);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, radius, tx, ty, tz, margin, invalidate]);

  return null;
}
