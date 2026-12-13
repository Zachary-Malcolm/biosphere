import type { ConceptSource } from '../../content/types';
import { Citation } from './Citation';

/** The references for a concept, each with the specific claims it supports (spec 03). */
export function SourceList({ sources }: { sources: ConceptSource[] }) {
  if (sources.length === 0) return <p className="muted">No sources listed.</p>;
  return (
    <ol className="source-list">
      {sources.map((s) => (
        <li key={s.sourceId + (s.locator ?? '')} className="source-list__item">
          <Citation sourceId={s.sourceId} locator={s.locator} />
          <details className="source-list__supports">
            <summary>What this source supports ({s.supports.length})</summary>
            <ul>
              {s.supports.map((claim) => (
                <li key={claim}>{claim}</li>
              ))}
            </ul>
          </details>
        </li>
      ))}
    </ol>
  );
}
