import { FidelityBadge } from '../../components/FidelityBadge';
import { SourceList } from '../../components/sources/SourceList';
import { getConcept } from '../../content/concepts';
import type { ConceptInput } from '../../content/define';
import { CATEGORY_LABEL, isStructureId, PALETTE } from '../../scenes/animal-cell/structures';

function ModelNotes({ concept }: { concept: ConceptInput }) {
  return (
    <details className="concept__model">
      <summary>About this part of the model</summary>
      {concept.scaleNote && (
        <p>
          <strong>Scale:</strong> {concept.scaleNote}
        </p>
      )}
      <h4>Assumptions</h4>
      <ul>
        {concept.assumptions.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
      <h4>What it leaves out</h4>
      <ul>
        {concept.limitations.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </details>
  );
}

/**
 * Details for the selected structure, read from the content store. With nothing selected it shows
 * the animal cell overview. `headingRef` receives the h2 so focus can move there on selection.
 */
export function ConceptPanel({
  conceptId,
  onFrame,
  onClear,
  onSelectRelated,
  headingRef,
  canFrame,
}: {
  conceptId: string | null;
  onFrame: () => void;
  onClear: () => void;
  onSelectRelated: (id: string) => void;
  headingRef?: React.Ref<HTMLHeadingElement>;
  canFrame: boolean;
}) {
  const concept = getConcept(conceptId ?? 'animal-cell');
  if (!concept) return <p className="muted">This structure has no entry yet.</p>;
  const isStructure = isStructureId(concept.id);
  const related = concept.relatedConceptIds.map((id) => getConcept(id)).filter((c): c is ConceptInput => !!c);

  return (
    <article className="concept" aria-labelledby="concept-title">
      <p className="eyebrow">{isStructure ? CATEGORY_LABEL[concept.category] : 'Cell Atlas'}</p>
      <h2 id="concept-title" className="concept__title" ref={headingRef} tabIndex={-1}>
        {isStructure && (
          <span
            className="swatch swatch--lg"
            style={{ background: PALETTE[concept.id as never] }}
            aria-hidden="true"
          />
        )}
        {concept.title}
      </h2>
      <FidelityBadge fidelity={concept.modelStatus} />
      <p className="concept__summary">{concept.summary}</p>

      {isStructure && (
        <div className="concept__actions">
          {canFrame && (
            <button type="button" className="btn" onClick={onFrame}>
              Frame in view <kbd>F</kbd>
            </button>
          )}
          <button type="button" className="btn" onClick={onClear}>
            Back to whole cell <kbd>Esc</kbd>
          </button>
        </div>
      )}

      {concept.explanation.map((p) => (
        <p key={p.slice(0, 40)}>{p}</p>
      ))}

      <h3>Key terms</h3>
      <dl className="concept__terms">
        {concept.keyTerms.map((t) => (
          <div key={t.term}>
            <dt>{t.term}</dt>
            <dd>{t.definition}</dd>
          </div>
        ))}
      </dl>

      <ModelNotes concept={concept} />

      {related.length > 0 && isStructure && (
        <>
          <h3>Related</h3>
          <ul className="concept__related">
            {related.map((r) => (
              <li key={r.id}>
                <button type="button" className="btn btn--small" onClick={() => onSelectRelated(r.id)}>
                  {r.title}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <h3>Sources</h3>
      <SourceList sources={concept.sources} />
      <p className="concept__review muted">
        Review status:{' '}
        {concept.reviewStatus === 'source_checked' ? 'checked against the sources above' : 'draft'}, not yet
        reviewed by an expert.
      </p>
    </article>
  );
}
