import { ConceptSchema, SourceRecordSchema, type Concept, type SourceRecord } from './schema';

export interface ValidationIssue {
  conceptId: string;
  path: string;
  message: string;
}

/**
 * Validates a set of concepts against the schema and against each other / the source registry.
 * Pure: takes plain data so tests can feed fixtures.
 */
export function validateContent(concepts: unknown[], sources: unknown[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  const validSources: SourceRecord[] = [];
  const sourceIds = new Set<string>();
  for (const raw of sources) {
    const r = SourceRecordSchema.safeParse(raw);
    const id = (raw as { id?: string })?.id ?? '(unknown source)';
    if (!r.success) {
      for (const i of r.error.issues)
        issues.push({ conceptId: `source:${id}`, path: i.path.join('.'), message: i.message });
      continue;
    }
    if (sourceIds.has(r.data.id))
      issues.push({ conceptId: `source:${id}`, path: 'id', message: 'Duplicate source ID' });
    sourceIds.add(r.data.id);
    validSources.push(r.data);
  }
  const sourceById = new Map(validSources.map((s) => [s.id, s]));

  const parsed: Concept[] = [];
  const conceptIds = new Set<string>();
  for (const raw of concepts) {
    const id = (raw as { id?: string })?.id ?? '(no id)';
    const r = ConceptSchema.safeParse(raw);
    if (!r.success) {
      for (const i of r.error.issues)
        issues.push({ conceptId: id, path: i.path.join('.'), message: i.message });
      continue;
    }
    if (conceptIds.has(r.data.id))
      issues.push({ conceptId: id, path: 'id', message: 'Duplicate concept ID' });
    conceptIds.add(r.data.id);
    parsed.push(r.data);
  }

  for (const c of parsed) {
    c.relatedConceptIds.forEach((rel, i) => {
      if (!conceptIds.has(rel))
        issues.push({
          conceptId: c.id,
          path: `relatedConceptIds.${i}`,
          message: `Unknown related concept "${rel}"`,
        });
      if (rel === c.id)
        issues.push({
          conceptId: c.id,
          path: `relatedConceptIds.${i}`,
          message: 'A concept cannot relate to itself',
        });
    });

    let verifiedCount = 0;
    c.sources.forEach((s, i) => {
      const src = sourceById.get(s.sourceId);
      if (!src) {
        issues.push({
          conceptId: c.id,
          path: `sources.${i}.sourceId`,
          message: `Unknown source "${s.sourceId}"`,
        });
        return;
      }
      if (src.status === 'verified') verifiedCount++;
      else if (c.reviewStatus !== 'draft')
        issues.push({
          conceptId: c.id,
          path: `sources.${i}.sourceId`,
          message: `"${s.sourceId}" is ${src.status}; only draft concepts may cite non-verified sources`,
        });
    });
    if (verifiedCount === 0)
      issues.push({ conceptId: c.id, path: 'sources', message: 'Cites no verified source' });
  }

  return issues;
}

export function formatIssues(issues: ValidationIssue[]): string {
  return issues.map((i) => `  ✗ ${i.conceptId} › ${i.path || '(root)'}: ${i.message}`).join('\n');
}
