import type { AnyModel } from './contract';
import type { RuntimeSnapshot } from './runtime';

/** Developer-only readout. Renders nothing in production builds. */
export function SimDiagnostics({
  model,
  snapshot,
}: {
  model: AnyModel;
  snapshot: RuntimeSnapshot<unknown, unknown>;
}) {
  if (!import.meta.env.DEV) return null;
  const meta = model.getModelMetadata();
  const rows: [string, string][] = [
    ['Model', meta.id],
    ['Fidelity', meta.fidelity],
    ['Seed', String(snapshot.seed)],
    ['Sim time', snapshot.simTime.toFixed(3)],
    ['Steps', String(snapshot.steps)],
    ['Speed', `${snapshot.speed}×`],
    ['State', snapshot.paused ? 'paused' : 'running'],
  ];
  return (
    <aside className="sim-diagnostics" aria-label="Simulation diagnostics (development only)">
      <p className="eyebrow">Diagnostics · dev only</p>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
