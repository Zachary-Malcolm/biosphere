import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { getConcept } from '../../content/concepts';
import { buildLayout, CENTRO_C, GOLGI_C, GOLGI_UP, NUC_C, RIBOSOME_R, type CellLayout } from './layout';
import { buildGeometries } from './geometry';
import { fresnelMaterial, organelleMaterial, setHighlight } from './materials';
import { CELL_WEDGE, NUC_WEDGE, hitsFromIntersections, resolvePick } from './picking';
import { PALETTE, STRUCTURE_IDS, type StructureId } from './structures';
import { useAnimalCell, type Vec3 } from './store';

export const LAYOUT_SEED = 7;

/** Ribosomes within this distance of the camera switch to the detailed mesh (finding #4). */
export const RIBOSOME_NEAR_RADIUS = 3.5;
export const RIBOSOME_NEAR_MAX = 600;

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _p = new THREE.Vector3();
const _e = new THREE.Euler();

function useCellResources(layout: CellLayout) {
  const geo = useMemo(() => buildGeometries(layout), [layout]);
  const mats = useMemo(() => {
    const m = {
      membrane: fresnelMaterial(PALETTE['plasma-membrane'], 0.035, 0.55, 2.4),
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
      // Dim on purpose: thousands of bright dots read as noise (finding #4).
      ribosome: organelleMaterial(PALETTE.ribosome, {
        clearcoat: 0,
        sheen: 0,
        roughness: 0.75,
        emissiveIntensity: 0.04,
      }),
      centriole: organelleMaterial(PALETTE.centrosome),
      microtubule: organelleMaterial(PALETTE.microtubule, { transparent: true, opacity: 0.75, clearcoat: 0 }),
    };
    for (const mat of [m.membrane, m.roughEr]) mat.clipIntersection = true;
    for (const mat of [m.nucleusOuter, m.nucleusInner]) mat.clipIntersection = true;
    return m;
  }, []);

  // Free GPU memory when the scene unmounts (route change). Checked by the e2e memory test.
  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => (Array.isArray(g) ? g.forEach((x) => x.dispose()) : g.dispose()));
      Object.values(mats).forEach((m) => m.dispose());
    },
    [geo, mats],
  );

  return { geo, mats };
}

export function CellScene({ reducedMotion }: { reducedMotion: boolean }) {
  const layout = useMemo(() => buildLayout(LAYOUT_SEED), []);
  const { geo, mats } = useCellResources(layout);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);

  const selection = useAnimalCell((s) => s.selection);
  const hovered = useAnimalCell((s) => s.hovered);
  const cutaway = useAnimalCell((s) => s.cutaway);
  const trueScale = useAnimalCell((s) => s.trueScale);
  const select = useAnimalCell((s) => s.select);
  const hover = useAnimalCell((s) => s.hover);
  const selected = selection?.conceptId ?? null;

  // ---- cutaway ----------------------------------------------------------------------------
  useEffect(() => {
    for (const mat of [mats.membrane, mats.roughEr]) {
      mat.clippingPlanes = cutaway ? CELL_WEDGE : [];
      mat.needsUpdate = true;
    }
    for (const mat of [mats.nucleusOuter, mats.nucleusInner]) {
      mat.clippingPlanes = cutaway ? NUC_WEDGE : [];
      mat.needsUpdate = true;
    }
    invalidate();
  }, [cutaway, mats, invalidate]);

  // ---- highlight (rim) --------------------------------------------------------------------
  const matsById = useMemo<Record<StructureId, THREE.Material[]>>(
    () => ({
      'plasma-membrane': [mats.membrane],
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
    for (const id of STRUCTURE_IDS) {
      const level = id === selected ? 1 : id === hovered ? 0.5 : 0;
      matsById[id].forEach((m) => setHighlight(m, level));
    }
    invalidate();
  }, [selected, hovered, matsById, invalidate]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  // ---- instanced meshes -------------------------------------------------------------------
  const poreRef = useRef<THREE.InstancedMesh>(null);
  const mitoOuterRef = useRef<THREE.InstancedMesh>(null);
  const mitoCristaeRef = useRef<THREE.InstancedMesh>(null);
  const lysoRef = useRef<THREE.InstancedMesh>(null);
  const peroxRef = useRef<THREE.InstancedMesh>(null);
  const vesicleRef = useRef<THREE.InstancedMesh>(null);
  const riboFarRef = useRef<THREE.InstancedMesh>(null);
  const riboNearRef = useRef<THREE.InstancedMesh>(null);
  const membraneGroup = useRef<THREE.Group>(null);

  const ribosomes = useMemo(() => [...layout.freeRibosomes, ...layout.erRibosomes], [layout]);
  const vesicleCount = layout.golgiVesicles.length + layout.movingVesicles.length;

  const writeMitochondria = (t: number) => {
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
  };

  const writeVesicles = (t: number) => {
    const base = layout.golgiVesicles.length;
    layout.movingVesicles.forEach((v, i) => {
      const u = (v.phase + t * v.speed) % 2;
      const along = u < 1 ? u : 2 - u; // there and back along its microtubule
      layout.microtubules[v.curve].getPointAt(0.08 + along * 0.85, _p);
      vesicleRef.current!.setMatrixAt(base + i, _m.compose(_p, _q.identity(), _s.setScalar(0.15)));
    });
    vesicleRef.current!.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(() => {
    layout.pores.forEach((p, i) =>
      poreRef.current!.setMatrixAt(i, _m.compose(p.pos, p.quat, _s.set(1, 1, 1))),
    );
    poreRef.current!.instanceMatrix.needsUpdate = true;
    poreRef.current!.computeBoundingSphere();
    const place = (mesh: THREE.InstancedMesh, pts: THREE.Vector3[], r: number) => {
      pts.forEach((p, i) => mesh.setMatrixAt(i, _m.compose(p, _q.identity(), _s.setScalar(r))));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    };
    place(lysoRef.current!, layout.lysosomes, 0.34);
    place(peroxRef.current!, layout.peroxisomes, 0.27);
    place(vesicleRef.current!, layout.golgiVesicles, 0.17);
    writeMitochondria(0);
    writeVesicles(0);
    mitoOuterRef.current!.computeBoundingSphere();
    mitoCristaeRef.current!.computeBoundingSphere();
    // writeMitochondria / writeVesicles only close over `layout` and refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout]);

  // ---- ribosome LOD -----------------------------------------------------------------------
  const lod = useRef({
    last: new THREE.Vector3(Infinity, 0, 0),
    scale: -1,
    near: new Uint8Array(ribosomes.length),
  });
  const updateRibosomes = (force = false) => {
    const r = trueScale ? RIBOSOME_R.true : RIBOSOME_R.teaching;
    const state = lod.current;
    if (!force && state.scale === r && state.last.distanceToSquared(camera.position) < 0.09) return;
    state.last.copy(camera.position);
    state.scale = r;

    const near = state.near;
    near.fill(0);
    const r2 = RIBOSOME_NEAR_RADIUS * RIBOSOME_NEAR_RADIUS;
    const candidates: [number, number][] = [];
    ribosomes.forEach((p, i) => {
      const d = p.distanceToSquared(camera.position);
      if (d < r2) candidates.push([d, i]);
    });
    if (candidates.length > RIBOSOME_NEAR_MAX) candidates.sort((a, b) => a[0] - b[0]);
    candidates.slice(0, RIBOSOME_NEAR_MAX).forEach(([, i]) => (near[i] = 1));

    const far = riboFarRef.current!;
    const close = riboNearRef.current!;
    let nf = 0;
    let nn = 0;
    ribosomes.forEach((p, i) => {
      _m.compose(p, _q.identity(), _s.setScalar(r));
      if (near[i]) close.setMatrixAt(nn++, _m);
      else far.setMatrixAt(nf++, _m);
    });
    far.count = nf;
    close.count = nn;
    far.instanceMatrix.needsUpdate = true;
    close.instanceMatrix.needsUpdate = true;
    far.computeBoundingSphere();
    close.computeBoundingSphere();
  };

  useLayoutEffect(() => {
    updateRibosomes(true);
    invalidate();
    // updateRibosomes reads trueScale, camera and refs; it is re-run when scale changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trueScale, ribosomes]);

  // ---- per-frame: LOD check and gentle motion ---------------------------------------------
  const clock = useRef(0);
  useFrame((_, dt) => {
    updateRibosomes();
    if (reducedMotion) return;
    clock.current += Math.min(dt, 0.1);
    const t = clock.current;
    writeMitochondria(t);
    writeVesicles(t);
    membraneGroup.current?.scale.setScalar(1 + 0.004 * Math.sin(t * 0.6));
  });

  // ---- picking ----------------------------------------------------------------------------
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return; // a drag to orbit, not a click
    e.stopPropagation();
    const hit = resolvePick(hitsFromIntersections(e.intersections, cutaway));
    if (hit) select(hit.sid, hit.point.toArray() as Vec3);
    else useAnimalCell.getState().clear();
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hover(resolvePick(hitsFromIntersections(e.intersections, cutaway))?.sid ?? null);
  };

  const sid = (id: StructureId) => ({ sid: id });
  const golgiQuat = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), GOLGI_UP),
    [],
  );

  const labelPoint: Vec3 | null = selected
    ? (selection?.instance?.point ?? (layout.focus[selected].anchor.toArray() as Vec3))
    : null;

  return (
    <group onClick={onClick} onPointerMove={onMove} onPointerOut={() => hover(null)}>
      {/* Nucleus */}
      <mesh
        geometry={geo.nucleusOuter}
        material={mats.nucleusOuter}
        position={NUC_C}
        userData={sid('nucleus')}
        renderOrder={2}
      />
      <mesh
        geometry={geo.nucleusInner}
        material={mats.nucleusInner}
        position={NUC_C}
        userData={sid('nucleus')}
        renderOrder={2}
      />
      <instancedMesh
        ref={poreRef}
        args={[geo.pore, mats.pore, layout.pores.length]}
        userData={sid('nuclear-pore')}
      />
      <mesh
        geometry={geo.nucleolus}
        material={mats.nucleolus}
        position={layout.nucleolus}
        userData={sid('nucleolus')}
      />
      <mesh geometry={geo.chromatin} material={mats.chromatin} userData={sid('chromatin')} />

      {/* Endomembrane system */}
      {geo.erSheets.map((g, i) => (
        <mesh
          key={i}
          geometry={g}
          material={mats.roughEr}
          position={NUC_C}
          userData={sid('rough-er')}
          renderOrder={1}
        />
      ))}
      <mesh geometry={geo.smoothEr} material={mats.smoothEr} userData={sid('smooth-er')} />
      <mesh
        geometry={geo.golgi}
        material={mats.golgi}
        position={GOLGI_C}
        quaternion={golgiQuat}
        userData={sid('golgi')}
      />
      <instancedMesh
        ref={lysoRef}
        args={[geo.smallSphere, mats.lysosome, layout.lysosomes.length]}
        userData={sid('lysosome')}
      />
      <instancedMesh
        ref={peroxRef}
        args={[geo.smallSphere, mats.peroxisome, layout.peroxisomes.length]}
        userData={sid('peroxisome')}
      />
      <instancedMesh
        ref={vesicleRef}
        args={[geo.smallSphere, mats.vesicle, vesicleCount]}
        userData={sid('vesicle')}
        frustumCulled={false}
      />

      {/* Energy */}
      <instancedMesh
        ref={mitoCristaeRef}
        args={[geo.mitoCristae, mats.mitoCristae, layout.mitochondria.length]}
        userData={sid('mitochondrion')}
      />
      <instancedMesh
        ref={mitoOuterRef}
        args={[geo.mitoOuter, mats.mitoOuter, layout.mitochondria.length]}
        userData={sid('mitochondrion')}
        renderOrder={1}
      />

      {/* Protein synthesis: two LOD meshes sharing one material */}
      <instancedMesh
        ref={riboFarRef}
        args={[geo.ribosomeFar, mats.ribosome, ribosomes.length]}
        userData={sid('ribosome')}
      />
      <instancedMesh
        ref={riboNearRef}
        args={[geo.ribosomeNear, mats.ribosome, RIBOSOME_NEAR_MAX]}
        userData={sid('ribosome')}
      />

      {/* Cytoskeleton */}
      <mesh
        geometry={trueScale ? geo.microtubulesTrue : geo.microtubulesTeaching}
        material={mats.microtubule}
        userData={sid('microtubule')}
      />
      <group position={CENTRO_C}>
        <mesh geometry={geo.centriole} material={mats.centriole} userData={sid('centrosome')} />
        <mesh
          geometry={geo.centriole}
          material={mats.centriole}
          rotation={[0, 0, Math.PI / 2]}
          position={[0.22, 0.1, 0]}
          userData={sid('centrosome')}
        />
      </group>

      {/* Plasma membrane last, so its translucency layers over the interior */}
      <group ref={membraneGroup}>
        <mesh
          geometry={geo.membrane}
          material={mats.membrane}
          userData={sid('plasma-membrane')}
          renderOrder={3}
        />
      </group>

      {selected && labelPoint && (
        <Html position={labelPoint} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <div className="cell-label" aria-hidden="true">
            <span className="cell-label__dot" style={{ background: PALETTE[selected] }} />
            {getConcept(selected)?.title ?? selected}
          </div>
        </Html>
      )}
    </group>
  );
}
