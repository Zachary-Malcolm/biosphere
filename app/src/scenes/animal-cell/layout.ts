// Seeded, deterministic cell layout (ported from the look-dev spike). Units: 1 = 1 µm.
// Sizes follow docs/research/SOURCE_LIBRARY.md (S-CBBN-*) where a value exists.
// Positions are an illustrative arrangement, not data.
import * as THREE from 'three';
import type { StructureId } from './structures';
import { createRng } from '../../sim/rng';

export const CELL_R = 10; // ~20 µm cell (HeLa at confluence, S-CBBN-human)
export const CELL_FLAT = 0.82; // cells on a surface are flatter than spheres
export const NUC_C = new THREE.Vector3(-1.6, 0.2, -0.6);
export const NUC_R = 3; // ~6 µm nucleus (2–10 µm, S-CBBN-nuclei)
export const GOLGI_C = new THREE.Vector3(3.4, -1.2, -3.6); // placed so the default camera sees the stack edge-on
export const GOLGI_UP = GOLGI_C.clone().sub(NUC_C).normalize(); // cis faces the nucleus
export const CENTRO_C = NUC_C.clone().addScaledVector(GOLGI_UP, NUC_R + 1.1);

export const RIBOSOME_R = { teaching: 0.055, true: 0.0125 }; // 25 nm diameter (S-CBBN-machines)
export const MICROTUBULE_R = { teaching: 0.045, true: 0.0125 }; // 25 nm diameter (S-BIO2E-4.5)

export interface ErSheet {
  radius: number;
  phiStart: number;
  phiLength: number;
  thetaStart: number;
  thetaLength: number;
  seed: number;
}

export interface Placed {
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
}

export interface MovingVesicle {
  curve: number;
  phase: number;
  speed: number;
}

export interface Focus {
  anchor: THREE.Vector3;
  center: THREE.Vector3;
  radius: number;
}

export interface CellLayout {
  erSheets: ErSheet[];
  mitochondria: Placed[];
  lysosomes: THREE.Vector3[];
  peroxisomes: THREE.Vector3[];
  freeRibosomes: THREE.Vector3[];
  erRibosomes: THREE.Vector3[];
  pores: Placed[];
  nucleolus: THREE.Vector3;
  chromatin: THREE.CatmullRomCurve3[];
  smoothEr: THREE.CatmullRomCurve3[];
  microtubules: THREE.CatmullRomCurve3[];
  golgiVesicles: THREE.Vector3[];
  movingVesicles: MovingVesicle[];
  focus: Record<StructureId, Focus>;
}

/** Radial wobble shared by ER sheet geometry and ER ribosome placement. */
export function erWobble(dir: THREE.Vector3, seed: number) {
  return (
    0.14 * Math.sin(5 * dir.x + seed) * Math.cos(4 * dir.y + 2 * seed) + 0.06 * Math.sin(7 * dir.z + seed * 3)
  );
}

export function sphereDir(phi: number, theta: number) {
  // Same convention as THREE.SphereGeometry.
  return new THREE.Vector3(
    -Math.cos(phi) * Math.sin(theta),
    Math.cos(theta),
    Math.sin(phi) * Math.sin(theta),
  );
}

export function membraneRadiusScale(dir: THREE.Vector3) {
  return 1 + 0.035 * Math.sin(3 * dir.x + 1.3) * Math.cos(2 * dir.z) + 0.02 * Math.sin(5 * dir.y + 0.7);
}

function insideCell(p: THREE.Vector3, margin: number) {
  const r = CELL_R - margin;
  return (p.x / r) ** 2 + (p.y / (r * CELL_FLAT)) ** 2 + (p.z / r) ** 2 < 1;
}

/** Keeps free objects out of the nucleus and the rough-ER shell on the nucleus's far side. */
function clearOfNucleusAndEr(p: THREE.Vector3, margin: number) {
  const d = p.clone().sub(NUC_C);
  const dist = d.length();
  if (dist < NUC_R + 0.4 + margin) return false;
  if (dist < 5.4 + margin && d.x / dist < 0.4) return false;
  return true;
}

function clearOfGolgi(p: THREE.Vector3, margin: number) {
  return p.distanceTo(GOLGI_C) > 2.3 + margin;
}

export function buildLayout(seed = 7): CellLayout {
  // Same sequence as the spike's mulberry32(seed), so the art-directed layout is unchanged.
  const rng = createRng(seed);
  const rand = () => rng.next();
  const r = (a: number, b: number) => a + (b - a) * rand();
  const randomDir = () => {
    const u = r(-1, 1);
    const t = r(0, Math.PI * 2);
    const s = Math.sqrt(1 - u * u);
    return new THREE.Vector3(s * Math.cos(t), u, s * Math.sin(t));
  };
  const randomInCell = () =>
    new THREE.Vector3(r(-CELL_R, CELL_R), r(-CELL_R, CELL_R) * CELL_FLAT, r(-CELL_R, CELL_R));

  const scatter = (
    count: number,
    ok: (p: THREE.Vector3) => boolean,
    minGap = 0,
    existing: THREE.Vector3[] = [],
  ) => {
    const out: THREE.Vector3[] = [];
    let guard = 0;
    while (out.length < count && guard++ < count * 400) {
      const p = randomInCell();
      if (!ok(p)) continue;
      if (minGap > 0 && [...out, ...existing].some((q) => q.distanceTo(p) < minGap)) continue;
      out.push(p);
    }
    return out;
  };

  // Rough ER: nested partial shells on the side of the nucleus away from the Golgi.
  const erSheets: ErSheet[] = [3.65, 4.15, 4.65, 5.15].map((radius, i) => ({
    radius,
    phiStart: -Math.PI / 2 + 0.35 + i * 0.05,
    phiLength: Math.PI - 0.7 - i * 0.1,
    thetaStart: 0.55 + i * 0.04,
    thetaLength: 1.9 - i * 0.08,
    seed: i * 1.7 + 0.4,
  }));

  const mitoPos = scatter(
    16,
    (p) => insideCell(p, 1.4) && clearOfNucleusAndEr(p, 0.8) && clearOfGolgi(p, 0.6),
    1.7,
  );
  const mitochondria = mitoPos.map((pos) => ({
    pos,
    quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), randomDir()),
  }));
  const big = [...mitoPos];
  const lysosomes = scatter(
    9,
    (p) => insideCell(p, 1) && clearOfNucleusAndEr(p, 0.4) && clearOfGolgi(p, 0.3),
    1.0,
    big,
  );
  big.push(...lysosomes);
  const peroxisomes = scatter(
    7,
    (p) => insideCell(p, 1) && clearOfNucleusAndEr(p, 0.4) && clearOfGolgi(p, 0.3),
    1.0,
    big,
  );
  big.push(...peroxisomes);

  const freeRibosomes = scatter(
    900,
    (p) => insideCell(p, 0.35) && clearOfNucleusAndEr(p, 0) && clearOfGolgi(p, 0),
  );

  const erRibosomes: THREE.Vector3[] = [];
  for (let i = 0; i < 1600; i++) {
    const s = erSheets[Math.floor(rand() * erSheets.length)];
    const dir = sphereDir(
      r(s.phiStart, s.phiStart + s.phiLength),
      r(s.thetaStart, s.thetaStart + s.thetaLength),
    );
    const side = rand() < 0.5 ? -1 : 1; // ribosomes sit on the cytoplasmic faces
    erRibosomes.push(NUC_C.clone().addScaledVector(dir, s.radius + erWobble(dir, s.seed) + side * 0.08));
  }

  // Nuclear pores: Fibonacci sphere.
  const pores: Placed[] = [];
  const nPores = 90;
  for (let i = 0; i < nPores; i++) {
    const y = 1 - (2 * (i + 0.5)) / nPores;
    const rad = Math.sqrt(1 - y * y);
    const a = i * Math.PI * (3 - Math.sqrt(5));
    const dir = new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad);
    pores.push({
      pos: NUC_C.clone().addScaledVector(dir, NUC_R - 0.05),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir),
    });
  }

  const nucleolus = NUC_C.clone().add(new THREE.Vector3(0.7, 0.5, 0.6));

  const walk = (start: THREE.Vector3, steps: number, step: number, ok: (p: THREE.Vector3) => boolean) => {
    const pts = [start.clone()];
    let dir = randomDir();
    for (let i = 0; i < steps; i++) {
      for (let tries = 0; tries < 20; tries++) {
        const nd = dir.clone().addScaledVector(randomDir(), 0.7).normalize();
        const np = pts[pts.length - 1].clone().addScaledVector(nd, step);
        if (ok(np)) {
          pts.push(np);
          dir = nd;
          break;
        }
      }
    }
    // A curve needs at least two points; if every step was rejected, take a short stub inward.
    if (pts.length < 2) pts.push(pts[0].clone().lerp(NUC_C, 0.08));
    return new THREE.CatmullRomCurve3(pts);
  };

  const chromatin = Array.from({ length: 8 }, () =>
    walk(
      NUC_C.clone().addScaledVector(randomDir(), r(0.4, 1.8)),
      12,
      0.6,
      (p) => p.distanceTo(NUC_C) < NUC_R - 0.45,
    ),
  );

  const smoothEr = Array.from({ length: 14 }, (_, i) => {
    const s = erSheets[3];
    const dir = sphereDir(
      s.phiStart + (s.phiLength * (i + 0.5)) / 14,
      r(s.thetaStart + 0.2, s.thetaStart + s.thetaLength - 0.2),
    );
    const start = NUC_C.clone().addScaledVector(dir, s.radius + 0.4);
    return walk(start, 7, 0.75, (p) => insideCell(p, 0.6) && p.distanceTo(NUC_C) > 5.3);
  });

  const microtubules = Array.from({ length: 36 }, () => {
    let end: THREE.Vector3;
    do {
      const d = randomDir();
      end = new THREE.Vector3(d.x * CELL_R, d.y * CELL_R * CELL_FLAT, d.z * CELL_R).multiplyScalar(0.94);
    } while (end.distanceTo(NUC_C) < 6);
    const pts = [CENTRO_C.clone()];
    for (const t of [0.33, 0.66]) {
      const p = CENTRO_C.clone().lerp(end, t).add(randomDir().multiplyScalar(1.1));
      const d = p.clone().sub(NUC_C);
      if (d.length() < NUC_R + 0.6) p.copy(NUC_C).addScaledVector(d.normalize(), NUC_R + 0.6);
      pts.push(p);
    }
    pts.push(end);
    return new THREE.CatmullRomCurve3(pts);
  });

  const golgiVesicles: THREE.Vector3[] = [];
  const golgiQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), GOLGI_UP);
  for (let i = 0; i < 14; i++) {
    const a = r(0, Math.PI * 2);
    const rad = r(0.6, 1.9);
    const local = new THREE.Vector3(Math.cos(a) * rad, r(0.9, 1.5), Math.sin(a) * rad);
    golgiVesicles.push(local.applyQuaternion(golgiQuat).add(GOLGI_C));
  }

  const movingVesicles = Array.from({ length: 12 }, (_, i) => ({
    curve: (i * 3) % microtubules.length,
    phase: rand(),
    speed: r(0.025, 0.05),
  }));

  const membraneAnchorDir = new THREE.Vector3(0.35, 0.75, 0.55).normalize();
  const membraneAnchor = new THREE.Vector3(
    membraneAnchorDir.x * CELL_R,
    membraneAnchorDir.y * CELL_R * CELL_FLAT,
    membraneAnchorDir.z * CELL_R,
  );
  const s2 = erSheets[2];
  const erAnchorDir = sphereDir(s2.phiStart + s2.phiLength * 0.75, s2.thetaStart + s2.thetaLength * 0.35);
  const erAnchor = NUC_C.clone().addScaledVector(erAnchorDir, s2.radius);
  const frontPore = pores.reduce((best, p) =>
    p.pos
      .clone()
      .sub(NUC_C)
      .normalize()
      .dot(new THREE.Vector3(0.6, 0.4, 0.7).normalize()) >
    best.pos
      .clone()
      .sub(NUC_C)
      .normalize()
      .dot(new THREE.Vector3(0.6, 0.4, 0.7).normalize())
      ? p
      : best,
  );

  const f = (anchor: THREE.Vector3, radius: number, center = anchor): Focus => ({ anchor, center, radius });
  const focus: Record<StructureId, Focus> = {
    'plasma-membrane': f(membraneAnchor, 11.5, new THREE.Vector3()),
    nucleus: f(NUC_C.clone().add(new THREE.Vector3(0, NUC_R + 0.2, 0)), 3.6, NUC_C),
    'nuclear-pore': f(frontPore.pos, 1.1),
    nucleolus: f(nucleolus, 1.6),
    chromatin: f(chromatin[0].getPointAt(0.5), 2.2, NUC_C),
    'rough-er': f(erAnchor, 5.6, NUC_C),
    'smooth-er': f(smoothEr[3].getPointAt(0.6), 2.5),
    golgi: f(GOLGI_C.clone().addScaledVector(GOLGI_UP, 0.8), 2.6, GOLGI_C),
    mitochondrion: f(mitochondria[0].pos, 1.8),
    lysosome: f(lysosomes[0], 1.1),
    peroxisome: f(peroxisomes[0], 1.1),
    vesicle: f(golgiVesicles[0], 1.4),
    ribosome: f(freeRibosomes[0], 0.6),
    centrosome: f(CENTRO_C, 1.0),
    microtubule: f(microtubules[0].getPointAt(0.55), 3),
  };

  return {
    erSheets,
    mitochondria,
    lysosomes,
    peroxisomes,
    freeRibosomes,
    erRibosomes,
    pores,
    nucleolus,
    chromatin,
    smoothEr,
    microtubules,
    golgiVesicles,
    movingVesicles,
    focus,
  };
}
