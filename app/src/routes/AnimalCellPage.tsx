import { lazy, Suspense } from 'react';
import { Link } from 'react-router';
import { StageLayout, usePageTitle } from '../components/layout';
import { FidelityBadge } from '../components/FidelityBadge';
import { useWebGLAvailable } from '../hooks/useWebGLAvailable';
import { SceneErrorBoundary } from '../three/SceneErrorBoundary';
import './pages.css';
import { SourceList } from '../components/sources/SourceList';
import { getConcept } from '../content/concepts';

const CELL = getConcept('animal-cell');

// three.js and the scene load only when this page is visited.
const CellPreviewScene = lazy(() => import('../scenes/animal-cell/CellPreviewScene'));

function SceneLoading() {
  return (
    <div className="scene-loading" role="status">
      <div className="scene-loading__pulse" aria-hidden="true" />
      Loading the 3D view…
    </div>
  );
}

function SceneFallback({ reason }: { reason: string }) {
  return (
    <div className="scene-fallback" role="status">
      <h2>3D view unavailable</h2>
      <p>{reason}</p>
      <p>
        You can still read <Link to="/about-models">how the models work</Link>.
      </p>
    </div>
  );
}

export default function AnimalCellPage() {
  usePageTitle('Animal cell');
  const webgl = useWebGLAvailable();

  return (
    <StageLayout
      panelLabel="Animal cell details"
      stage={
        webgl ? (
          <SceneErrorBoundary
            fallback={<SceneFallback reason="The 3D view could not start on this device." />}
          >
            <Suspense fallback={<SceneLoading />}>
              <CellPreviewScene />
            </Suspense>
          </SceneErrorBoundary>
        ) : (
          <SceneFallback reason="Your browser could not start WebGL, which the 3D view needs." />
        )
      }
      panel={
        <>
          <div className="panel-section">
            <p className="eyebrow">Cell Atlas · Preview</p>
            <h1>Animal cell</h1>
            <FidelityBadge fidelity="illustrative" />
            <p>
              This early preview shows only the outer boundary of the cell, the plasma membrane, drawn as a
              glassy shell so you can see inside.
            </p>
            <p>The full explorer, with organelles you can select and read about, is in development.</p>
          </div>
          <div className="panel-section">
            <h2>Scale</h2>
            <p className="panel-note">
              The cell is drawn about 20 micrometres (µm) across. Real animal cells vary widely in size; this
              is an illustrative choice, not a measurement of a particular cell.
            </p>
          </div>
          {CELL && (
            <div className="panel-section">
              <h2>Sources</h2>
              <SourceList sources={CELL.sources} />
            </div>
          )}
        </>
      }
    />
  );
}
