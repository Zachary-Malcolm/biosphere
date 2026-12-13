import { getConcept } from '../../content/concepts';
import {
  CATEGORY_LABEL,
  PALETTE,
  STRUCTURE_IDS,
  type StructureId,
} from '../../scenes/animal-cell/structures';
import { useAnimalCell } from '../../scenes/animal-cell/store';

/** Structures grouped by function, in content order. Each button selects the structure and opens its concept. */
const GROUPS = (() => {
  const m = new Map<string, StructureId[]>();
  for (const id of STRUCTURE_IDS) {
    const c = getConcept(id);
    const label = c ? CATEGORY_LABEL[c.category] : 'Other';
    m.set(label, [...(m.get(label) ?? []), id]);
  }
  return [...m.entries()];
})();

export function StructureList({ onChoose }: { onChoose: (id: StructureId) => void }) {
  const selected = useAnimalCell((s) => s.selection?.conceptId ?? null);
  const hover = useAnimalCell((s) => s.hover);
  return (
    <nav className="structure-list" aria-label="Cell structures">
      {GROUPS.map(([group, ids]) => (
        <div key={group} className="structure-list__group">
          <h3 className="structure-list__heading">{group}</h3>
          <ul>
            {ids.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  className="structure-list__item"
                  aria-pressed={selected === id}
                  onClick={() => onChoose(id)}
                  onMouseEnter={() => hover(id)}
                  onMouseLeave={() => hover(null)}
                  onFocus={() => hover(id)}
                  onBlur={() => hover(null)}
                >
                  <span className="swatch" style={{ background: PALETTE[id] }} aria-hidden="true" />
                  {getConcept(id)?.title ?? id}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
