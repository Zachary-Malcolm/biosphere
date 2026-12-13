import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { buildLayout, CENTRO_C, GOLGI_C, GOLGI_UP, NUC_C, RIBOSOME_R, type CellLayout } from './layout';
import { buildGeometries } from './geometry';
import { fresnelMaterial, organelleMaterial, PALETTE, setHighlight, transmissionMembrane } from './materials';
import { STRUCTURE_BY_ID, STRUCTURES, type StructureId } from './structures';

export interface SceneSettings {
  cutaway: boolean;
  trueScale: boolean;
  reducedMotion: boolean;
  glow: boolean;
  membrane: 'fresnel' | 'transmission';
  labels: 'selected' | 'all';
}

interface Props {
  settings: SceneSettings;
  selected: StructureId | null;
  hovered: StructureId | null;
  onPick: (id: StructureId | null, point?: THREE.Vector3) => void;
  onHover: (id: StructureId | null) => void;
  layoutRef?: (layout: CellLayout) => void;
}

// Surfaces that enclose other structures. A click "passes through" them to what is inside.
const CONTAINERS = new Set<StructureId>(['plasma-membrane', 'nucleus']);

// Cutaway: remove the wedge x > cx AND z > cz (clipIntersection).
function wedgePlanes(cx: number, cz: number) {
  return [new THREE.Plane(new THREE.Vector3(-1, 0, 0), cx), new THREE.Plane(new THREE.Vector3(0, 0, -1), cz)];
}
const CELL_WEDGE = wedgePlanes(-0.5, 0);
const NUC_WEDGE = wedgePlanes(NUC_C.x + 0.3, NUC_C.z + 0.3);
const CLIPPED_BY: Partial<Record<StructureId, THREE.Plane[]>> = {
  'plasma-membrane': CELL_WEDGE,
  nucleus: NUC_WEDGE,
  'rough-er': CELL_WEDGE,
};

interface Hit {
  sid: StructureId;
  point: THREE.Vector3;
}

function isClippedAway(hit: Hit, cutaway: boolean) {
  const planes = cutaway ? CLIPPED_BY[hit.sid] : undefined;
  if (!planes) return false;
  return planes.every((p) => p.distanceToPoint(hit.point) < 0);
}

/** Choose what the user meant: the innermost thing along the ray, without "seeing through" solid organelles. */
export function resolvePick(hits: Hit[]): Hit | null {
  if (hits.length === 0) return null;
  const first = hits[0];
  if (!CONTAINERS.has(first.sid)) return first;
  let last = 0;
  hits.forEach((h, i) => {
    if (h.sid === first.sid) last = i;
  });
  const inside = hits.slice(1, last).filter((h) => h.sid !== first.sid);
  return resolvePick(inside) ?? first;
}

function hitsFrom(e: ThreeEvent<MouseEvent | PointerEvent>, cutaway: boolean): Hit[] {
  return e.intersections
    .map((i) => ({ sid: i.object.userData.sid as StructureId | undefined, point: i.point }))
    .filter((h): h is Hit => !!h.sid)
    .filter((h) => !isClippedAway(h, cutaway));
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _p = new THREE.Vector3();
const _e = new THREE.Euler();

export function CellScene({ settings, selected, hovered, onPick, onHover, layoutRef }: Props) {
  const layout = useMemo(() => buildLayout(7), []);
  const geo = useMemo(() => buildGeometries(layout), [layout]);

  useEffect(() => {
    layoutRef?.(layout);
  }, [layout, layoutRef]);

  const mats = useMemo(() => {
    const m = {
      membraneFresnel: fresnelMaterial(PALETTE['plasma-membrane'], 0.035, 0.55, 2.4),
      membraneTransmission: transmissionMembrane(),
      nucleusOuter: fresnelMaterial(PALETTE.nucleus, 0.08, 0.7, 1.8),
      nucleusInner: fresnelMaterial(PALETTE.nucleus, 0.04, 0.35, 1.6),
      pore: organelleMaterial(PALETTE['nuclear-pore'], { roughness: 0.5 }),
      nucleolus: organelleMaterial(PALETTE.nucleolus, { roughness: 0.6 }),
      chromatin: organelleMaterial(PALETTE.chromatin, { roughness: 0.6, clearcoat: 0 }),
      roughEr: organelleMaterial(PALETTE['rough-er'], {
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
      smoothEr: organelleMaterial(PALETTE['smooth-er'], { transparent: true, opacity: 0.85 }),
      golgi: organelleMaterial(PALETTE.golgi),
      mitoOuter: organelleMaterial(PALETTE.mitochondrion, {
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        roughness: 0.2,
      }),
      mitoCristae: organelleMaterial('#ff9a6b', { roughness: 0.5 }),
      lysosome: organelleMaterial(PALETTE.lysosome),
      peroxisome: organelleMaterial(PALETTE.peroxisome),
      vesicle: organelleMaterial(PALETTE.vesicle, { transparent: true, opacity: 0.85 }),
      ribosome: organelleMaterial(PALETTE.ribosome, { clearcoat: 0, sheen: 0, roughness: 0.7 }),
      centriole: organelleMaterial(PALETTE.centrosome),
      microtubule: organelleMaterial(PALETTE.microtubule, { transparent: true, opacity: 0.75, clearcoat: 0 }),
    };
    for (const mat of [m.membraneFresnel, m.membraneTransmission, m.roughEr]) {
      mat.clippingPlanes = CELL_WEDGE;
      mat.clipIntersection = true;
    }
    for (const mat of [m.nucleusOuter, m.nucleusInner]) {
      mat.clippingPlanes = NUC_WEDGE;
      mat.clipIntersection = true;
    }
    return m;
  }, []);

  // Dispose GPU resources when the scene unmounts (route change in the real app).
  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => (Array.isArray(g) ? g.forEach((x) => x.dispose()) : g.dispose()));
      Object.values(mats).forEach((m) => m.dispose());
    },
    [geo, mats],
  );

  useEffect(() => {
    const cut = settings.cutaway;
    for (const mat of [mats.membraneFresnel, mats.membraneTransmission, mats.roughEr]) {
      mat.clippingPlanes = cut ? CELL_WEDGE : [];
      mat.needsUpdate = true;
    }
    for (const mat of [mats.nucleusOuter, mats.nucleusInner]) {
      mat.clippingPlanes = cut ? NUC_WEDGE : [];
      mat.needsUpdate = true;
    }
  }, [settings.cutaway, mats]);

  const matsById: Record<StructureId, THREE.Material[]> = useMemo(
    () => ({
      'plasma-membrane': [mats.membraneFresnel, mats.membraneTransmission],
      nucleus: [mats.nucleusOuter, mats.nucleusInner],
      'nuclear-pore': [mats.pore],
      nucleolus: [mats.nucleolus],
      chromatin: [mats.chromatin],
      'rough-er': [mats.roughEr],
      'smooth-er': [mats.smoothEr],
      golgi: [mats.golgi],
      mitochondrion: [mats.mitoOuter, mats.mitoCristae],
      lysosome: [mats.lysosome],
      peroxisome: [mats.peroxisome],
      vesicle: [mats.vesicle],
      ribosome: [mats.ribosome],
      centrosome: [mats.centriole],
      microtubule: [mats.microtubule],
    }),
    [mats],
  );

  useEffect(() => {
    for (const s of STRUCTURES) {
      const level = s.id === selected ? 1 : s.id === hovered ? 0.5 : 0;
      matsById[s.id].forEach((m) => setHighlight(m, level));
    }
  }, [selected, hovered, matsById]);

  // ---- instanced meshes -------------------------------------------------------------
  const poreRef = useRef<THREE.InstancedMesh>(null);
  const mitoOuterRef = useRef<THREE.InstancedMesh>(null);
  const mitoCristaeRef = useRef<THREE.InstancedMesh>(null);
  const lysoRef = useRef<THREE.InstancedMesh>(null);
  const peroxRef = useRef<THREE.InstancedMesh>(null);
  const vesicleRef = useRef<THREE.InstancedMesh>(null);
  const riboRef = useRef<THREE.InstancedMesh>(null);
  const membraneGroup = useRef<THREE.Group>(null);

  const riboCount = layout.freeRibosomes.length + layout.erRibosomes.length;
  const vesicleCount = layout.golgiVesicles.length + layout.movingVesicles.length;

  useLayoutEffect(() => {
    layout.pores.forEach((p, i) => poreRef.current!.setMatrixAt(i, _m.compose(p.pos, p.quat, _s.set(1, 1, 1))));
    poreRef.current!.instanceMatrix.needsUpdate = true;
    const place = (ref: React.RefObject<THREE.InstancedMesh | null>, pts: THREE.Vector3[], r: number) => {
      pts.forEach((p, i) => ref.current!.setMatrixAt(i, _m.compose(p, _q.identity(), _s.setScalar(r))));
      ref.current!.instanceMatrix.needsUpdate = true;
      ref.current!.computeBoundingSphere();
    };
    place(lysoRef, layout.lysosomes, 0.34);
    place(peroxRef, layout.peroxisomes, 0.27);
    place(vesicleRef, [...layout.golgiVesicles, ...layout.movingVesicles.map(() => new THREE.Vector3())], 0.17);
    writeMitochondria(0);
    writeVesicles(0);
    poreRef.current!.computeBoundingSphere();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout]);

  useLayoutEffect(() => {
    const r = settings.trueScale ? RIBOSOME_R.true : RIBOSOME_R.teaching;
    [...layout.freeRibosomes, ...layout.erRibosomes].forEach((p, i) =>
      riboRef.current!.setMatrixAt(i, _m.compose(p, _q.identity(), _s.setScalar(r))),
    );
    riboRef.current!.instanceMatrix.needsUpdate = true;
    riboRef.current!.computeBoundingSphere();
  }, [layout, settings.trueScale]);

  function writeMitochondria(t: number) {
    layout.mitochondria.forEach((m, i) => {
      _e.set(Math.sin(t * 0.4 + i) * 0.08, Math.sin(t * 0.3 + i * 2) * 0.1, 0);
      _q.setFromEuler(_e).premultiply(m.quat);
      _p.copy(m.pos).addScaledVector(GOLGI_UP, Math.sin(t * 0.25 + i * 1.3) * 0.06);
      _m.compose(_p, _q, _s.set(1, 1, 1));
      mitoOuterRef.current!.setMatrixAt(i, _m);
      mitoCristaeRef.current!.setMatrixAt(i, _m);
    });
    mitoOuterRef.current!.instanceMatrix.needsUpdate = true;
    mitoCristaeRef.current!.instanceMatrix.needsUpdate = true;
    mitoOuterRef.current!.computeBoundingSphere();
    mitoCristaeRef.current!.computeBoundingSphere();
  }

  function writeVesicles(t: number) {
    const base = layout.golgiVesicles.length;
    layout.movingVesicles.forEach((v, i) => {
      const u = (v.phase + t * v.speed) % 2;
      const along = u < 1 ? u : 2 - u; // there and back along its microtubule
      layout.microtubules[v.curve].getPointAt(0.08 + along * 0.85, _p);
      vesicleRef.current!.setMatrixAt(base + i, _m.compose(_p, _q.identity(), _s.setScalar(0.15)));
    });
    vesicleRef.current!.instanceMatrix.needsUpdate = true;
  }

  // Simulation-style clock: advances only while motion is allowed; frame rate does not change outcomes.
  const [pickAnchor, setPickAnchor] = useState<Hit | null>(null);
  const clock = useRef(0);
  useFrame((_, dt) => {
    if (settings.reducedMotion) return;
    clock.current += Math.min(dt, 0.1);
    const t = clock.current;
    writeMitochondria(t);
    writeVesicles(t);
    membraneGroup.current?.scale.setScalar(1 + 0.004 * Math.sin(t * 0.6));
  });

  // ---- picking --------------------------------------------------------------------
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return; // a drag to orbit, not a click
    e.stopPropagation();
    const hit = resolvePick(hitsFrom(e, settings.cutaway));
    setPickAnchor(hit ? { sid: hit.sid, point: hit.point.clone() } : null);
    onPick(hit?.sid ?? null, hit?.point.clone());
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const id = resolvePick(hitsFrom(e, settings.cutaway))?.sid ?? null;
    if (id !== hovered) onHover(id);
  };
  const onOut = () => onHover(null);

  const sid = (id: StructureId) => ({ sid: id });

  const golgiQuat = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), GOLGI_UP),
    [],
  );

  const labelIds: StructureId[] =
    settings.labels === 'all' ? STRUCTURES.map((s) => s.id) : selected ? [selected] : [];

  return (
    <group onClick={onClick} onPointerMove={onMove} onPointerOut={onOut}>
      {/* Nucleus */}
      <mesh geometry={geo.nucleusOuter} material={mats.nucleusOuter} userData={sid('nucleus')} renderOrder={2} />
      <mesh geometry={geo.nucleusInner} material={mats.nucleusInner} userData={sid('nucleus')} renderOrder={2} />
      <instancedMesh ref={poreRef} args={[geo.pore, mats.pore, layout.pores.length]} userData={sid('nuclear-pore')} />
      <mesh geometry={geo.nucleolus} material={mats.nucleolus} position={layout.nucleolus} userData={sid('nucleolus')} />
      <mesh geometry={geo.chromatin} material={mats.chromatin} userData={sid('chromatin')} />

      {/* Endomembrane system */}
      {geo.erSheets.map((g, i) => (
        <mesh key={i} geometry={g} material={mats.roughEr} position={NUC_C} userData={sid('rough-er')} renderOrder={1} />
      ))}
      <mesh geometry={geo.smoothEr} material={mats.smoothEr} userData={sid('smooth-er')} />
      <mesh geometry={geo.golgi} material={mats.golgi} position={GOLGI_C} quaternion={golgiQuat} userData={sid('golgi')} />
      <instancedMesh ref={lysoRef} args={[geo.smallSphere, mats.lysosome, layout.lysosomes.length]} userData={sid('lysosome')} />
      <instancedMesh ref={peroxRef} args={[geo.smallSphere, mats.peroxisome, layout.peroxisomes.length]} userData={sid('peroxisome')} />
      <instancedMesh ref={vesicleRef} args={[geo.smallSphere, mats.vesicle, vesicleCount]} userData={sid('vesicle')} frustumCulled={false} />

      {/* Energy */}
      <instancedMesh ref={mitoCristaeRef} args={[geo.mitoCristae, mats.mitoCristae, layout.mitochondria.length]} userData={sid('mitochondrion')} />
      <instancedMesh ref={mitoOuterRef} args={[geo.mitoOuter, mats.mitoOuter, layout.mitochondria.length]} userData={sid('mitochondrion')} renderOrder={1} />

      {/* Protein synthesis */}
      <instancedMesh ref={riboRef} args={[geo.ribosome, mats.ribosome, riboCount]} userData={sid('ribosome')} />

      {/* Cytoskeleton */}
      <mesh
        geometry={settings.trueScale ? geo.microtubulesTrue : geo.microtubulesTeaching}
        material={mats.microtubule}
        userData={sid('microtubule')}
      />
      <group position={CENTRO_C}>
        <mesh geometry={geo.centriole} material={mats.centriole} userData={sid('centrosome')} />
        <mesh geometry={geo.centriole} material={mats.centriole} rotation={[0, 0, Math.PI / 2]} position={[0.22, 0.1, 0]} userData={sid('centrosome')} />
      </group>

      {/* Plasma membrane: drawn last so its translucency layers over the interior */}
      <group ref={membraneGroup}>
        <mesh
          geometry={geo.membrane}
          material={settings.membrane === 'fresnel' ? mats.membraneFresnel : mats.membraneTransmission}
          userData={sid('plasma-membrane')}
          renderOrder={3}
        />
      </group>

      {labelIds.map((id) => (
        <Html
          key={id}
          position={id === selected && pickAnchor?.sid === id ? pickAnchor.point : layout.focus[id].anchor}
          center
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className={`label ${id === selected ? 'label--selected' : ''}`}>
            <span className="label__dot" style={{ background: PALETTE[id] }} />
            {STRUCTURE_BY_ID[id].name}
          </div>
        </Html>
      ))}
    </group>
  );
}
