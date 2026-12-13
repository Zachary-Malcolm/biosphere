import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  CELL_FLAT,
  CELL_R,
  NUC_R,
  erWobble,
  membraneRadiusScale,
  type CellLayout,
  type ErSheet,
} from './layout';

export function membraneGeometry() {
  const g = new THREE.SphereGeometry(1, 128, 80);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const s = membraneRadiusScale(v) * CELL_R;
    p.setXYZ(i, v.x * s, v.y * s * CELL_FLAT, v.z * s);
  }
  g.computeVertexNormals();
  return g;
}

export function erSheetGeometry(sheet: ErSheet) {
  const g = new THREE.SphereGeometry(
    1,
    72,
    36,
    sheet.phiStart,
    sheet.phiLength,
    sheet.thetaStart,
    sheet.thetaLength,
  );
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    v.multiplyScalar(sheet.radius + erWobble(v, sheet.seed));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export function tubesGeometry(curves: THREE.Curve<THREE.Vector3>[], radius: number, radial = 6) {
  return mergeGeometries(curves.map((c) => new THREE.TubeGeometry(c, 64, radius, radial, false)));
}

/** One Golgi stack: curved, flattened cisternae; local +y = cis→trans. */
export function golgiGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.SphereGeometry(1, 40, 14);
    const sx = 1.75 - Math.abs(i - 2.5) * 0.17;
    const sz = 1.1 - Math.abs(i - 2.5) * 0.1;
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k) * sx;
      const z = p.getZ(k) * sz;
      const y = p.getY(k) * 0.06 + 0.15 * (x * x + z * z) + (i * 0.34 - 0.85);
      p.setXYZ(k, x, y, z);
    }
    g.computeVertexNormals();
    parts.push(g);
  }
  return mergeGeometries(parts);
}

export function mitoOuterGeometry() {
  return new THREE.CapsuleGeometry(0.5, 1.1, 10, 28, 1);
}

/** Cristae as alternating shelves that reach in from either side of the inner membrane. */
export function mitoCristaeGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 7; k++) {
    const b = new THREE.BoxGeometry(0.62, 0.04, 0.6, 1, 1, 1);
    b.translate(k % 2 === 0 ? -0.1 : 0.1, -0.78 + k * 0.26, 0);
    parts.push(b);
  }
  return mergeGeometries(parts);
}

export function nucleusShellGeometry(offset: number) {
  return new THREE.SphereGeometry(NUC_R - offset, 72, 48);
}

/**
 * Ribosome geometry for one LOD level (spike finding #4). Vertices are merged and normals smoothed
 * so the low-poly shapes read as rounded particles instead of crystals.
 */
export function ribosomeGeometry(detail: 0 | 1) {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, detail));
  g.computeVertexNormals();
  return g;
}

/** Triangles drawn for one geometry (indexed or not). */
export function triangleCount(g: THREE.BufferGeometry) {
  return (g.index ? g.index.count : g.attributes.position.count) / 3;
}

export function disposeAll(geos: (THREE.BufferGeometry | null | undefined)[]) {
  for (const g of geos) g?.dispose();
}

export type LayoutGeometries = ReturnType<typeof buildGeometries>;

export function buildGeometries(layout: CellLayout) {
  return {
    membrane: membraneGeometry(),
    nucleusOuter: nucleusShellGeometry(0),
    nucleusInner: nucleusShellGeometry(0.1),
    pore: new THREE.TorusGeometry(0.11, 0.035, 8, 16),
    nucleolus: new THREE.IcosahedronGeometry(0.9, 4),
    chromatin: tubesGeometry(layout.chromatin, 0.05, 5),
    erSheets: layout.erSheets.map(erSheetGeometry),
    smoothEr: tubesGeometry(layout.smoothEr, 0.1, 8),
    golgi: golgiGeometry(),
    mitoOuter: mitoOuterGeometry(),
    mitoCristae: mitoCristaeGeometry(),
    smallSphere: new THREE.IcosahedronGeometry(1, 3),
    ribosomeFar: ribosomeGeometry(0),
    ribosomeNear: ribosomeGeometry(1),
    microtubulesTeaching: tubesGeometry(layout.microtubules, 0.045, 6),
    microtubulesTrue: tubesGeometry(layout.microtubules, 0.0125, 5),
    centriole: new THREE.CylinderGeometry(0.1, 0.1, 0.45, 18, 1),
  };
}
