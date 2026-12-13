import * as THREE from 'three';
import { CELL_WEDGE, hitsFromIntersections, isClippedAway, resolvePick, type Hit } from './picking';
import type { StructureId } from './structures';

const hit = (sid: StructureId, x = 0, y = 0, z = 0): Hit => ({ sid, point: new THREE.Vector3(x, y, z) });
const ids = (h: Hit | null) => h?.sid ?? null;

describe('resolvePick', () => {
  it('returns nothing for no hits', () => {
    expect(resolvePick([])).toBeNull();
  });

  it('passes through the membrane to the structure inside', () => {
    expect(ids(resolvePick([hit('plasma-membrane'), hit('mitochondrion'), hit('plasma-membrane')]))).toBe(
      'mitochondrion',
    );
  });

  it('passes through nested containers (membrane → nucleus → nucleolus)', () => {
    const hits = [
      hit('plasma-membrane'),
      hit('nucleus'),
      hit('nucleus'),
      hit('nucleolus'),
      hit('nucleus'),
      hit('nucleus'),
      hit('plasma-membrane'),
    ];
    expect(ids(resolvePick(hits))).toBe('nucleolus');
  });

  it('selects the container itself when nothing is inside along the ray', () => {
    expect(ids(resolvePick([hit('plasma-membrane'), hit('plasma-membrane')]))).toBe('plasma-membrane');
    expect(
      ids(resolvePick([hit('plasma-membrane'), hit('nucleus'), hit('nucleus'), hit('plasma-membrane')])),
    ).toBe('nucleus');
  });

  it('does not see through solid organelles', () => {
    expect(ids(resolvePick([hit('golgi'), hit('mitochondrion')]))).toBe('golgi');
    expect(
      ids(resolvePick([hit('plasma-membrane'), hit('lysosome'), hit('nucleus'), hit('plasma-membrane')])),
    ).toBe('lysosome');
  });

  it('ignores things beyond the far side of a container', () => {
    // Ray enters and leaves the membrane, then hits nothing inside: anything after the exit is outside.
    expect(ids(resolvePick([hit('plasma-membrane'), hit('plasma-membrane'), hit('ribosome')]))).toBe(
      'plasma-membrane',
    );
  });
});

describe('cutaway-aware hits', () => {
  // CELL_WEDGE removes the region x > -0.5 AND z > 0.
  it('drops hits on parts the cutaway has removed', () => {
    expect(isClippedAway(hit('plasma-membrane', 5, 0, 5), true)).toBe(true);
    expect(isClippedAway(hit('plasma-membrane', -5, 0, 5), true)).toBe(false);
    expect(isClippedAway(hit('plasma-membrane', 5, 0, -5), true)).toBe(false);
  });

  it('keeps everything when the cutaway is off, and never clips unclipped structures', () => {
    expect(isClippedAway(hit('plasma-membrane', 5, 0, 5), false)).toBe(false);
    expect(isClippedAway(hit('mitochondrion', 5, 0, 5), true)).toBe(false);
  });

  it('builds hits from raw intersections, skipping untagged objects and clipped parts', () => {
    const tagged = (sid: string) => Object.assign(new THREE.Object3D(), { userData: { sid } });
    const raw = [
      { object: tagged('plasma-membrane'), point: new THREE.Vector3(5, 0, 5) }, // in the removed wedge
      { object: new THREE.Object3D(), point: new THREE.Vector3() }, // e.g. a helper
      { object: tagged('mitochondrion'), point: new THREE.Vector3(4, 0, 4) },
      { object: tagged('plasma-membrane'), point: new THREE.Vector3(-5, 0, -5) },
    ];
    const hits = hitsFromIntersections(raw, true);
    expect(hits.map((h) => h.sid)).toEqual(['mitochondrion', 'plasma-membrane']);
    // With the front of the membrane cut away, the click lands on the mitochondrion.
    expect(ids(resolvePick(hits))).toBe('mitochondrion');
    expect(CELL_WEDGE).toHaveLength(2);
  });
});
