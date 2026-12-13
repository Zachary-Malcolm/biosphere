import * as THREE from 'three';
import { buildLayout, CELL_FLAT, CELL_R, NUC_C, NUC_R } from './layout';
import { buildGeometries, triangleCount } from './geometry';
import { LAYOUT_SEED, RIBOSOME_NEAR_MAX } from './CellScene';
import { STRUCTURE_IDS } from './structures';

const layout = buildLayout(LAYOUT_SEED);

describe('cell layout', () => {
  it('is deterministic for a seed', () => {
    const again = buildLayout(LAYOUT_SEED);
    expect(again.mitochondria.map((m) => m.pos.toArray())).toEqual(
      layout.mitochondria.map((m) => m.pos.toArray()),
    );
    expect(again.freeRibosomes[123].toArray()).toEqual(layout.freeRibosomes[123].toArray());
  });

  it('keeps the spike counts (disclosed in the scale notes)', () => {
    expect(layout.mitochondria).toHaveLength(16);
    expect(layout.lysosomes).toHaveLength(9);
    expect(layout.peroxisomes).toHaveLength(7);
    expect(layout.freeRibosomes.length + layout.erRibosomes.length).toBe(2500);
    expect(layout.pores).toHaveLength(90);
    expect(layout.microtubules).toHaveLength(36);
  });

  it('places free organelles inside the cell and outside the nucleus', () => {
    const inside = (p: THREE.Vector3) =>
      (p.x / CELL_R) ** 2 + (p.y / (CELL_R * CELL_FLAT)) ** 2 + (p.z / CELL_R) ** 2 < 1;
    for (const p of [...layout.mitochondria.map((m) => m.pos), ...layout.lysosomes, ...layout.peroxisomes]) {
      expect(inside(p)).toBe(true);
      expect(p.distanceTo(NUC_C)).toBeGreaterThan(NUC_R);
    }
  });

  it('puts the pores on the nuclear envelope (the nucleus is centred on NUC_C)', () => {
    for (const pore of layout.pores) expect(pore.pos.distanceTo(NUC_C)).toBeCloseTo(NUC_R - 0.05, 5);
  });

  it('has a camera focus for every structure', () => {
    for (const id of STRUCTURE_IDS) expect(layout.focus[id].radius).toBeGreaterThan(0);
  });
});

describe('performance budget (≤ 300k triangles)', () => {
  it('stays within budget in the worst case (teaching scale, maximum near-LOD ribosomes)', () => {
    const g = buildGeometries(layout);
    const t = triangleCount;
    const ribos = layout.freeRibosomes.length + layout.erRibosomes.length;
    const total =
      t(g.membrane) +
      t(g.nucleusOuter) +
      t(g.nucleusInner) +
      t(g.pore) * layout.pores.length +
      t(g.nucleolus) +
      t(g.chromatin) +
      g.erSheets.reduce((s, x) => s + t(x), 0) +
      t(g.smoothEr) +
      t(g.golgi) +
      (t(g.mitoOuter) + t(g.mitoCristae)) * layout.mitochondria.length +
      t(g.smallSphere) *
        (layout.lysosomes.length + layout.peroxisomes.length + layout.golgiVesicles.length + 12) +
      t(g.ribosomeFar) * (ribos - RIBOSOME_NEAR_MAX) +
      t(g.ribosomeNear) * RIBOSOME_NEAR_MAX +
      t(g.microtubulesTeaching) +
      t(g.centriole) * 2;
    expect(total).toBeLessThanOrEqual(300_000);
    Object.values(g).forEach((x) => (Array.isArray(x) ? x.forEach((y) => y.dispose()) : x.dispose()));
  });

  it('ribosome LOD: near detail is rounder but still small', () => {
    const g = buildGeometries(layout);
    expect(triangleCount(g.ribosomeFar)).toBe(20);
    expect(triangleCount(g.ribosomeNear)).toBe(80);
    expect(g.ribosomeNear.index).not.toBeNull(); // merged vertices → smooth normals
  });
});
