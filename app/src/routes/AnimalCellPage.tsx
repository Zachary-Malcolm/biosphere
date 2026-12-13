import { lazy, Suspense, useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { StageLayout, usePageTitle } from '../components/layout';
import { getConcept } from '../content/concepts';
import { useWebGLAvailable } from '../hooks/useWebGLAvailable';
import { hasModifier, isTextEntry } from '../lib/keyboard';
import type { CellCameraApi } from '../scenes/animal-cell/camera';
import { INITIAL_ANIMAL_CELL, useAnimalCell } from '../scenes/animal-cell/store';
import { isStructureId, type StructureId } from '../scenes/animal-cell/structures';
import { SceneErrorBoundary } from '../three/SceneErrorBoundary';
import { CellToolbar, ScaleBadge } from './animal-cell/CellToolbar';
import { ConceptPanel } from './animal-cell/ConceptPanel';
import { StructureList } from './animal-cell/StructureList';
import './animal-cell/animal-cell.css';
import './pages.css';

// three.js and the scene load only when this page is visited (finding #11).
const AnimalCellScene = lazy(() => import('../scenes/animal-cell/AnimalCellScene'));

function SceneLoading() {
  return (
    <div className="scene-loading" role="status">
      <div className="scene-loading__pulse" aria-hidden="true" />
      Loading the 3D view…
    </div>
  );
}

function SceneFallback({ reason, onChoose }: { reason: string; onChoose: (id: StructureId) => void }) {
  return (
    <div className="scene-fallback scene-fallback--list" role="region" aria-label="3D view unavailable">
      <h2>3D view unavailable</h2>
      <p>{reason}</p>
      <p>You can still explore every structure: choose one to read about it.</p>
      <StructureList onChoose={onChoose} />
      <p>
        <Link to="/about-models">How our models work</Link>
      </p>
    </div>
  );
}

const KEY_HELP =
  'Drag to rotate, scroll or pinch to zoom. Keys: arrows rotate · + − zoom · R reset · F frame · Esc clear.';

export default function AnimalCellPage() {
  usePageTitle('Animal cell');
  const webgl = useWebGLAvailable();
  const cameraApi = useRef<CellCameraApi | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const selection = useAnimalCell((s) => s.selection);
  const select = useAnimalCell((s) => s.select);
  const clear = useAnimalCell((s) => s.clear);
  const selectedId = selection?.conceptId ?? null;
  const selectedTitle = selectedId ? getConcept(selectedId)?.title : null;

  // Every visit starts from the whole-cell overview.
  useEffect(() => () => useAnimalCell.setState({ ...INITIAL_ANIMAL_CELL }), []);

  const chooseFromList = (id: StructureId) => {
    select(id);
    cameraApi.current?.frame(id);
    headingRef.current?.scrollIntoView?.({ block: 'nearest' });
  };

  const selectRelated = (id: string) => {
    if (isStructureId(id)) chooseFromList(id);
    else clear();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (hasModifier(e) || isTextEntry(e.target)) return;
      const api = cameraApi.current;
      const active = document.activeElement;
      const onStage = !active || active === document.body || !!stageRef.current?.contains(active);
      const { selection: sel } = useAnimalCell.getState();
      switch (e.key) {
        case 'Escape':
          if (!sel) return;
          clear();
          break;
        case 'r':
        case 'R':
          api?.reset();
          break;
        case 'f':
        case 'F':
          if (sel) api?.frame(sel.conceptId, sel.instance?.point);
          break;
        // Rotation and zoom only when the 3D view (or nothing) has focus, so lists still scroll normally.
        case 'ArrowLeft':
          if (!onStage) return;
          api?.orbit(-12, 0);
          break;
        case 'ArrowRight':
          if (!onStage) return;
          api?.orbit(12, 0);
          break;
        case 'ArrowUp':
          if (!onStage) return;
          api?.orbit(0, -12);
          break;
        case 'ArrowDown':
          if (!onStage) return;
          api?.orbit(0, 12);
          break;
        case '+':
        case '=':
          if (!onStage) return;
          api?.dolly(3);
          break;
        case '-':
        case '_':
          if (!onStage) return;
          api?.dolly(-3);
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [clear]);

  return (
    <StageLayout
      panelLabel="Animal cell details"
      stage={
        webgl ? (
          <div
            className="cell-stage"
            ref={stageRef}
            tabIndex={0}
            aria-label="3D view"
            aria-describedby="cell-keys"
          >
            <SceneErrorBoundary
              fallback={
                <SceneFallback
                  reason="The 3D view could not start on this device."
                  onChoose={chooseFromList}
                />
              }
            >
              <Suspense fallback={<SceneLoading />}>
                <AnimalCellScene apiRef={cameraApi} />
              </Suspense>
            </SceneErrorBoundary>
            <CellToolbar onReset={() => cameraApi.current?.reset()} />
            <div className="cell-stage__footer">
              <p id="cell-keys" className="cell-keys">
                {KEY_HELP}
              </p>
              <ScaleBadge />
            </div>
          </div>
        ) : (
          <SceneFallback
            reason="Your browser could not start WebGL, which the 3D view needs."
            onChoose={chooseFromList}
          />
        )
      }
      panel={
        <>
          <div className="panel-section">
            <p className="eyebrow">Cell Atlas · Preview</p>
            <h1>Explore an animal cell</h1>
            <p className="sr-only" aria-live="polite">
              {selectedTitle ? `Selected: ${selectedTitle}` : 'Showing the whole cell'}
            </p>
            {!selectedId && (
              <p className="panel-note">Click a structure in the cell, or choose one from the list below.</p>
            )}
          </div>
          <div className="panel-section">
            <ConceptPanel
              conceptId={selectedId}
              canFrame={webgl}
              headingRef={headingRef}
              onFrame={() =>
                selection && cameraApi.current?.frame(selection.conceptId, selection.instance?.point)
              }
              onClear={clear}
              onSelectRelated={selectRelated}
            />
          </div>
          {webgl && (
            <div className="panel-section">
              <h2>All structures</h2>
              <StructureList onChoose={chooseFromList} />
            </div>
          )}
        </>
      }
    />
  );
}
