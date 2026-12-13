import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { CameraControls, Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { SceneCanvas } from '../../three/SceneCanvas';
import { fitDistance } from '../../three/FitCamera';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { CellScene, LAYOUT_SEED } from './CellScene';
import { buildLayout } from './layout';
import { HOME_FIT_RADIUS, HOME_POSITION, HOME_TARGET, type CellCameraApi } from './camera';
import { useAnimalCell } from './store';

const DESCRIPTION =
  'A 3D illustrative model of an animal cell about 20 micrometres across, with a wedge cut away. It shows a nucleus with pores, chromatin and a nucleolus, rough and smooth endoplasmic reticulum, a Golgi stack, mitochondria, lysosomes, peroxisomes, vesicles, ribosomes, a centrosome and microtubules. Every structure can also be chosen from the structure list.';

const debugEnabled = () =>
  import.meta.env.DEV ||
  (typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug'));

/** Owns the camera controls: aspect-aware home view, framing, keyboard orbit and zoom. */
function CameraRig({ apiRef, animate }: { apiRef: RefObject<CellCameraApi | null>; animate: boolean }) {
  const controls = useRef<CameraControls>(null);
  const size = useThree((s) => s.size);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const userMoved = useRef(false);
  const layout = useMemo(() => buildLayout(LAYOUT_SEED), []);

  const home = useMemo(() => {
    const target = new THREE.Vector3(...HOME_TARGET);
    const dir = new THREE.Vector3(...HOME_POSITION).sub(target).normalize();
    return { target, dir };
  }, []);

  const goHome = (smooth: boolean) => {
    const c = controls.current;
    if (!c) return;
    const d = fitDistance(HOME_FIT_RADIUS, camera.fov, size.width / Math.max(size.height, 1), 1.02);
    const p = home.target.clone().addScaledVector(home.dir, d);
    void c.setLookAt(p.x, p.y, p.z, home.target.x, home.target.y, home.target.z, smooth);
  };

  // Refit on resize until the learner moves the camera themselves.
  useEffect(() => {
    if (!userMoved.current) goHome(false);
    // goHome reads size via closure; size is the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height]);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const onStart = () => (userMoved.current = true);
    c.addEventListener('controlstart', onStart);
    return () => c.removeEventListener('controlstart', onStart);
  }, []);

  useEffect(() => {
    apiRef.current = {
      reset: () => {
        userMoved.current = false;
        goHome(animate);
      },
      frame: (id, point) => {
        const f = layout.focus[id];
        const c = controls.current;
        if (!f || !c) return;
        userMoved.current = true;
        // Frame the clicked instance when there is one, else the representative (finding #8).
        const centre = point ? new THREE.Vector3(...point) : f.center;
        void c.fitToSphere(new THREE.Sphere(centre, f.radius), animate);
      },
      orbit: (az, polar) => {
        userMoved.current = true;
        void controls.current?.rotate(THREE.MathUtils.degToRad(az), THREE.MathUtils.degToRad(polar), animate);
      },
      dolly: (d) => {
        userMoved.current = true;
        void controls.current?.dolly(d, animate);
      },
    };
    return () => {
      apiRef.current = null;
    };
    // goHome is stable in behaviour; animate and layout are the real inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiRef, animate, layout, size.width, size.height]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={1.2}
      maxDistance={48}
      smoothTime={0.35}
      dollySpeed={0.6}
    />
  );
}

export interface SceneStats {
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  programs: number;
  fps: number;
}

/** Count every pass of a frame (composer included), not just the last render call. */
function setInfoAutoReset(gl: THREE.WebGLRenderer, on: boolean) {
  gl.info.autoReset = on;
}

/** Collects render stats for the whole frame (all composer passes) and reports them twice a second. */
function PerfProbe({ onSample }: { onSample: (stats: SceneStats) => void }) {
  const gl = useThree((s) => s.gl);
  const acc = useRef({ frames: 0, time: 0, calls: 0, triangles: 0 });
  useEffect(() => {
    setInfoAutoReset(gl, false);
    return () => setInfoAutoReset(gl, true);
  }, [gl]);
  useFrame((_, dt) => {
    const a = acc.current;
    const { calls, triangles } = gl.info.render;
    if (calls > 0) {
      a.calls = calls;
      a.triangles = triangles;
    }
    a.frames++;
    a.time += dt;
    if (a.time > 0.5) {
      onSample({
        calls: a.calls,
        triangles: a.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        programs: gl.info.programs?.length ?? 0,
        fps: Math.round(a.frames / a.time),
      });
      a.frames = 0;
      a.time = 0;
    }
    gl.info.reset();
  });
  return null;
}

declare global {
  interface Window {
    __BIOSPHERE_DEBUG__?: {
      stats(): SceneStats;
      camera(): { position: number[]; target: number[] };
      setSceneMounted(mounted: boolean): void;
      sceneMounted(): boolean;
    };
  }
}

function DebugHook({
  getStats,
  mounted,
  setMounted,
}: {
  getStats: () => SceneStats;
  mounted: boolean;
  setMounted: (m: boolean) => void;
}) {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as unknown as CameraControls | null;
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    window.__BIOSPHERE_DEBUG__ = {
      stats: getStats,
      camera: () => {
        const t = new THREE.Vector3();
        controls?.getTarget(t);
        return { position: camera.position.toArray(), target: t.toArray() };
      },
      setSceneMounted: (m) => {
        setMounted(m);
        invalidate();
      },
      sceneMounted: () => mounted,
    };
    return () => {
      delete window.__BIOSPHERE_DEBUG__;
    };
  }, [camera, controls, invalidate, mounted, setMounted, getStats]);
  return null;
}

/** The full animal cell scene (lazy-loaded). The page owns the panel, list and toolbar. */
export default function AnimalCellScene({ apiRef }: { apiRef: RefObject<CellCameraApi | null> }) {
  const reduced = useReducedMotion();
  const clear = useAnimalCell((s) => s.clear);
  const [sceneMounted, setSceneMounted] = useState(true);
  const [debug] = useState(debugEnabled);
  const stats = useRef<SceneStats>({
    calls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
    programs: 0,
    fps: 0,
  });
  const perfText = useRef<HTMLDivElement>(null);

  return (
    <>
      <SceneCanvas
        interactive
        label="3D animal cell (illustrative model)"
        description={DESCRIPTION}
        camera={{ position: HOME_POSITION, fov: 40 }}
        onPointerMissed={(e) => {
          if (e.type === 'click') clear();
        }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[12, 18, 10]} intensity={1.6} />
        <directionalLight position={[-14, -6, -10]} intensity={0.7} color="#6fa8ff" />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2} color="#cfe3ff" position={[0, 8, 6]} scale={[12, 4, 1]} />
          <Lightformer form="ring" intensity={1.5} color="#ffd2f0" position={[-8, -2, 6]} scale={4} />
          <Lightformer form="rect" intensity={1} color="#7fb8ff" position={[6, -6, -8]} scale={[10, 10, 1]} />
        </Environment>
        {sceneMounted && <CellScene reducedMotion={reduced} />}
        <CameraRig apiRef={apiRef} animate={!reduced} />
        {/* Bloom is off under reduced motion (finding #3): less GPU work, no shimmering glow. */}
        {!reduced && (
          <EffectComposer multisampling={0}>
            <Bloom intensity={0.7} luminanceThreshold={0.6} luminanceSmoothing={0.3} mipmapBlur />
          </EffectComposer>
        )}
        {debug && (
          <PerfProbe
            onSample={(st) => {
              stats.current = st;
              if (perfText.current)
                perfText.current.textContent = `${st.fps} fps · ${st.calls} draw calls · ${(st.triangles / 1000).toFixed(0)}k tris · ${st.geometries} geometries`;
            }}
          />
        )}
        {debug && (
          <DebugHook
            getStats={() => ({ ...stats.current })}
            mounted={sceneMounted}
            setMounted={setSceneMounted}
          />
        )}
      </SceneCanvas>
      {import.meta.env.DEV && <div className="cell-perf" ref={perfText} aria-hidden="true" />}
    </>
  );
}
