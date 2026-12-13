import { ContentPage, usePageTitle } from '../../components/layout';
import { FidelityBadge } from '../../components/FidelityBadge';
import { defaultParameters } from '../../sim/contract';
import { demoDecay } from '../../sim/models/demoDecay';
import { SimControls } from '../../sim/SimControls';
import { SimDiagnostics } from '../../sim/SimDiagnostics';
import { useSimulation } from '../../sim/useSimulation';

const META = demoDecay.getModelMetadata();

/** Development-only page that exercises the simulation runtime with the abstract demo model. */
export default function DevSimPage() {
  usePageTitle('Dev: simulation runtime');
  const { runtime, snapshot } = useSimulation(demoDecay, { seed: 42, params: defaultParameters(META) });
  const o = snapshot.outputs;
  const pct = (v: number) => `${Math.max(0, Math.min(100, (v / snapshot.state.initial) * 100))}%`;

  return (
    <ContentPage>
      <p className="eyebrow">Developer tools</p>
      <h1>{META.title}</h1>
      <FidelityBadge fidelity={META.fidelity} />
      <p>{META.summary}</p>

      <SimControls runtime={runtime} snapshot={snapshot} />

      <div className="dev-sim__bars" aria-hidden="true">
        <div className="dev-sim__bar" style={{ width: pct(o.remaining) }} />
        <div className="dev-sim__bar dev-sim__bar--expected" style={{ width: pct(o.expectedRemaining) }} />
      </div>
      <p>
        Tokens remaining: <strong>{o.remaining}</strong> (expected on average {o.expectedRemaining.toFixed(1)}
        )
      </p>

      <SimDiagnostics model={demoDecay} snapshot={snapshot} />
    </ContentPage>
  );
}
