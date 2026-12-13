import * as THREE from 'three';
import { NUC_C } from './layout';
import type { StructureId } from './structures';

export interface Hit {
  sid: StructureId;
  point: THREE.Vector3;
}

/** Surfaces that enclose other structures. A click passes through them to what is inside. */
export const CONTAINERS = new Set<StructureId>(['plasma-membrane', 'nucleus']);

/** Cutaway removes the wedge x > cx AND z > cz (used with clipIntersection = true). */
export function wedgePlanes(cx: number, cz: number) {
  return [new THREE.Plane(new THREE.Vector3(-1, 0, 0), cx), new THREE.Plane(new THREE.Vector3(0, 0, -1), cz)];
}
export const CELL_WEDGE = wedgePlanes(-0.5, 0);
export const NUC_WEDGE = wedgePlanes(NUC_C.x + 0.3, NUC_C.z + 0.3);

/** Which structures the cutaway clips, and by which planes. */
export const CLIPPED_BY: Partial<Record<StructureId, THREE.Plane[]>> = {
  'plasma-membrane': CELL_WEDGE,
  nucleus: NUC_WEDGE,
  'rough-er': CELL_WEDGE,
};

/**
 * Raycasts ignore clipping planes, so a hit on a part the cutaway has removed must be dropped
 * (spike finding #7). With clipIntersection, a point is removed only if it is behind *every* plane.
 */
export function isClippedAway(hit: Hit, cutaway: boolean): boolean {
  const planes = cutaway ? CLIPPED_BY[hit.sid] : undefined;
  if (!planes) return false;
  return planes.every((p) => p.distanceToPoint(hit.point) < 0);
}

/**
 * Choose what the user meant from hits sorted near → far: the innermost structure along the ray,
 * passing through container shells (membrane, nucleus) but never "seeing through" solid organelles.
 */
export function resolvePick(hits: Hit[]): Hit | null {
  if (hits.length === 0) return null;
  const first = hits[0];
  if (!CONTAINERS.has(first.sid)) return first;
  // Everything between entering this container and leaving it again is inside it.
  let last = 0;
  hits.forEach((h, i) => {
    if (h.sid === first.sid) last = i;
  });
  const inside = hits.slice(1, last).filter((h) => h.sid !== first.sid);
  return resolvePick(inside) ?? first;
}

/** Converts raw intersections to hits: tagged objects only, minus anything the cutaway removed. */
export function hitsFromIntersections(
  intersections: { object: THREE.Object3D; point: THREE.Vector3 }[],
  cutaway: boolean,
): Hit[] {
  return intersections
    .map((i) => ({ sid: i.object.userData.sid as StructureId | undefined, point: i.point }))
    .filter((h): h is Hit => !!h.sid)
    .filter((h) => !isClippedAway(h, cutaway));
}
