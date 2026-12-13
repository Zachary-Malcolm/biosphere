import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { CameraControls, Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { CellScene, type SceneSettings } from './CellScene';
import type { CellLayout } from './layout';
import { PALETTE } from './materials';
import { STRUCTURE_BY_ID, STRUCTURES, type StructureId } from './structures';

const HOME = { pos: [17, 9, 22] as const, target: [0.5, -0.5, 0] as const };

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Writes FPS / draw calls / triangles straight to the DOM: no per-frame React state. */
function PerfProbe({ target }: { target: React.RefObject<HTMLDivElement | null> }) {
  const gl = useThree((s) => s.gl);
  const acc = useRef({ frames: 0, time: 0 });
  useEffect(() => {
    gl.info.autoReset = false;
    return () => {
      gl.info.autoReset = true;
    };
  }, [gl]);
  useFrame((_, dt) => {
    const a = acc.current;
    a.frames++;
    a.time += dt;
    const { calls, triangles } = gl.info.render;
    if (a.time > 0.5 && target.current) {
      target.current.textContent = `${Math.round(a.frames / a.time)} fps · ${calls} draw calls · ${(triangles / 1000).toFixed(0)}k tris · ${gl.info.memory.geometries} geometries`;
      a.frames = 0;
      a.time = 0;
    }
    gl.info.reset();
  });
  return null;
}

export default function App() {
  const prefersReduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const [settings, setSettings] = useState<SceneSettings>({
    cutaway: true,
    trueScale: false,
    reducedMotion: prefersReduced,
    glow: true,
    membrane: 'fresnel',
    labels: 'selected',
  });
  const [selected, setSelected] = useState<StructureId | null>(null);
  const [hovered, setHovered] = useState<StructureId | null>(null);
  const pickPoint = useRef<{ id: StructureId; point: THREE.Vector3 } | null>(null);
  const controls = useRef<CameraControls>(null);
  const layout = useRef<CellLayout | null>(null);
  const perfRef = useRef<HTMLDivElement>(null);
  const [hasGL] = useState(webglAvailable);

  const set = <K extends keyof SceneSettings>(k: K, v: SceneSettings[K]) => setSettings((s) => ({ ...s, [k]: v }));
  const animate = !settings.reducedMotion;

  const resetView = useCallback(() => {
    controls.current?.setLookAt(...HOME.pos, ...HOME.target, animate);
  }, [animate]);

  const frame = useCallback(
    (id: StructureId) => {
      const f = layout.current?.focus[id];
      if (!f || !controls.current) return;
      // Frame the instance the user clicked, if any; otherwise the representative one.
      const p = pickPoint.current?.id === id ? pickPoint.current.point : f.center;
      controls.current.fitToSphere(new THREE.Sphere(p.clone(), f.radius), animate);
    },
    [animate],
  );

  const selectFromList = (id: StructureId) => {
    pickPoint.current = null;
    setSelected(id);
    frame(id);
  };

  // Keyboard: arrows orbit, +/- zoom, R reset, F frame selection, Esc clear.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      const c = controls.current;
      if (!c) return;
      const step = THREE.MathUtils.degToRad(12);
      switch (e.key) {
        case 'ArrowLeft': c.rotate(-step, 0, animate); break;
        case 'ArrowRight': c.rotate(step, 0, animate); break;
        case 'ArrowUp': c.rotate(0, -step, animate); break;
        case 'ArrowDown': c.rotate(0, step, animate); break;
        case '+': case '=': c.dolly(3, animate); break;
        case '-': case '_': c.dolly(-3, animate); break;
        case 'r': case 'R': resetView(); break;
        case 'f': case 'F': if (selected) frame(selected); break;
        case 'Escape': setSelected(null); break;
        default: return;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [animate, frame, resetView, selected]);

  const info = selected ? STRUCTURE_BY_ID[selected] : null;
  const groups = useMemo(() => {
    const m = new Map<string, typeof STRUCTURES>();
    STRUCTURES.forEach((s) => m.set(s.group, [...(m.get(s.group) ?? []), s]));
    return [...m.entries()];
  }, []);

  return (
    <div className="app">
      <main className="viewport" aria-label="3D animal cell (illustrative model)">
        <p className="sr-only">
          A 3D illustrative model of an animal cell about 20 micrometres across, with a wedge cut away. It shows a
          nucleus with pores and a nucleolus, rough and smooth endoplasmic reticulum, a Golgi stack, mitochondria,
          lysosomes, peroxisomes, vesicles, ribosomes, a centrosome and microtubules. Use the structure list to select
          and read about each part.
        </p>
        {hasGL ? (
          <Canvas
            dpr={[1, 1.75]}
            gl={{ antialias: true, localClippingEnabled: true } as never}
            camera={{ position: [...HOME.pos], fov: 40, near: 0.05, far: 200 }}
            onCreated={({ gl }) => {
              gl.localClippingEnabled = true;
              gl.toneMapping = THREE.ACESFilmicToneMapping;
            }}
            onPointerMissed={(e) => {
              if (e.type === 'click') setSelected(null);
            }}
          >
            <color attach="background" args={['#060a14']} />
            <ambientLight intensity={0.35} />
            <directionalLight position={[12, 18, 10]} intensity={1.6} />
            <directionalLight position={[-14, -6, -10]} intensity={0.7} color="#6fa8ff" />
            <Environment resolution={128} frames={1}>
              <Lightformer form="rect" intensity={2} color="#cfe3ff" position={[0, 8, 6]} scale={[12, 4, 1]} />
              <Lightformer form="ring" intensity={1.5} color="#ffd2f0" position={[-8, -2, 6]} scale={4} />
              <Lightformer form="rect" intensity={1} color="#7fb8ff" position={[6, -6, -8]} scale={[10, 10, 1]} />
            </Environment>
            <Suspense fallback={null}>
              <CellScene
                settings={settings}
                selected={selected}
                hovered={hovered}
                onPick={(id, point) => {
                  pickPoint.current = id && point ? { id, point } : null;
                  setSelected(id);
                }}
                onHover={setHovered}
                layoutRef={(l) => (layout.current = l)}
              />
            </Suspense>
            <CameraControls
              ref={controls}
              makeDefault
              minDistance={1.5}
              maxDistance={48}
              smoothTime={0.35}
              dollySpeed={0.6}
            />
            {settings.glow && (
              <EffectComposer multisampling={0}>
                <Bloom intensity={0.75} luminanceThreshold={0.55} luminanceSmoothing={0.3} mipmapBlur />
              </EffectComposer>
            )}
            <PerfProbe target={perfRef} />
          </Canvas>
        ) : (
          <div className="fallback" role="status">
            <h2>3D view unavailable</h2>
            <p>Your browser could not start WebGL. You can still browse every structure in the list.</p>
          </div>
        )}

        <div className="toolbar" role="toolbar" aria-label="View controls">
          <button onClick={resetView}>Reset view</button>
          <button aria-pressed={settings.cutaway} onClick={() => set('cutaway', !settings.cutaway)}>Cutaway</button>
          <button aria-pressed={settings.trueScale} onClick={() => set('trueScale', !settings.trueScale)}>True scale</button>
          <button aria-pressed={settings.labels === 'all'} onClick={() => set('labels', settings.labels === 'all' ? 'selected' : 'all')}>All labels</button>
          <button aria-pressed={!settings.reducedMotion} onClick={() => set('reducedMotion', !settings.reducedMotion)}>Motion</button>
          <details className="lookdev">
            <summary>Look-dev</summary>
            <label>
              <input type="checkbox" checked={settings.glow} onChange={(e) => set('glow', e.target.checked)} /> Glow (bloom)
            </label>
            <label>
              Membrane{' '}
              <select value={settings.membrane} onChange={(e) => set('membrane', e.target.value as SceneSettings['membrane'])}>
                <option value="fresnel">Fresnel shell (cheap)</option>
                <option value="transmission">Glass transmission (costly)</option>
              </select>
            </label>
          </details>
        </div>
        <div className="perf" ref={perfRef} aria-hidden="true" />
        <div className="scale-badge">
          {settings.trueScale
            ? 'True scale: ribosomes and microtubules at real size (~25 nm)'
            : 'Teaching scale: small parts enlarged; cell ≈ 20 µm'}
        </div>
      </main>

      <aside className="panel" aria-label="Structure details">
        <header className="panel__head">
          <p className="eyebrow">BIOSPHERE · look-dev spike</p>
          <h1>Animal cell</h1>
          <p className="fidelity"><span className="chip">Illustrative</span> Layout and motion are a teaching picture, not data.</p>
        </header>

        <section className="details" aria-live="polite">
          {info ? (
            <>
              <h2>
                <span className="swatch" style={{ background: PALETTE[info.id] }} aria-hidden="true" />
                {info.name}
              </h2>
              <p className="group">{info.group}</p>
              <p>{info.oneLine}</p>
              <p className="scale"><strong>Scale:</strong> {info.scaleNote}</p>
              <p className="sources">Sources: {info.sources.join(', ')} · <em>draft, not reviewed</em></p>
              <div className="row">
                <button onClick={() => frame(info.id)}>Frame in view (F)</button>
                <button onClick={() => setSelected(null)}>Clear (Esc)</button>
              </div>
            </>
          ) : (
            <p className="hint">Click a structure in the cell, or choose one below. Drag to orbit, scroll or pinch to zoom.</p>
          )}
        </section>

        <nav className="list" aria-label="Structures">
          {groups.map(([group, items]) => (
            <div key={group}>
              <h3>{group}</h3>
              <ul>
                {items.map((s) => (
                  <li key={s.id}>
                    <button
                      aria-pressed={selected === s.id}
                      onClick={() => selectFromList(s.id)}
                      onMouseEnter={() => setHovered(s.id)}
                      onMouseLeave={() => setHovered(null)}
                    >
                      <span className="swatch" style={{ background: PALETTE[s.id] }} aria-hidden="true" />
                      {s.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <p className="keys">Keys: arrows orbit · +/− zoom · R reset · F frame · Esc clear</p>
      </aside>
    </div>
  );
}
