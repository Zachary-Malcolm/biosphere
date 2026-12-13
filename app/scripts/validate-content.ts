/**
 * npm run validate:content
 * Checks every concept record against the schema, the source registry and each other,
 * and checks the registry against docs/research/SOURCE_LIBRARY.md. Exits 1 on any issue.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CONCEPTS } from '../src/content/concepts';
import { SOURCES } from '../src/content/sources';
import { formatIssues, validateContent } from '../src/content/validate';
import { compareWithLibrary, parseLibraryIds } from '../src/content/library';
import { MODELS } from '../src/sim/registry';

const libraryPath = fileURLToPath(new URL('../../docs/research/SOURCE_LIBRARY.md', import.meta.url));
const issues = validateContent(CONCEPTS, SOURCES);

const { missingFromRegistry, missingFromLibrary } = compareWithLibrary(
  parseLibraryIds(readFileSync(libraryPath, 'utf8')),
  SOURCES.map((s) => s.id),
);
for (const id of missingFromRegistry)
  issues.push({ conceptId: `source:${id}`, path: '', message: 'In SOURCE_LIBRARY.md but not in sources.ts' });
for (const id of missingFromLibrary)
  issues.push({ conceptId: `source:${id}`, path: '', message: 'In sources.ts but not in SOURCE_LIBRARY.md' });

// Simulation models cite sources the same way concepts do.
const sourceIds = new Set(SOURCES.map((s) => s.id));
for (const model of MODELS.list()) {
  const meta = model.getModelMetadata();
  meta.sources.forEach((src, i) => {
    if (!sourceIds.has(src.sourceId))
      issues.push({
        conceptId: `model:${meta.id}`,
        path: `sources.${i}.sourceId`,
        message: `Unknown source "${src.sourceId}"`,
      });
  });
  if (!meta.assumptions.length || !meta.limitations.length)
    issues.push({
      conceptId: `model:${meta.id}`,
      path: '',
      message: 'Models must state assumptions and limitations',
    });
}

const counts = CONCEPTS.reduce<Record<string, number>>((acc, c) => {
  acc[c.reviewStatus] = (acc[c.reviewStatus] ?? 0) + 1;
  return acc;
}, {});

if (issues.length) {
  console.error(`Content validation failed with ${issues.length} issue(s):\n${formatIssues(issues)}`);
  process.exit(1);
}
console.log(
  `Content OK: ${CONCEPTS.length} concepts (${Object.entries(counts)
    .map(([k, v]) => `${v} ${k}`)
    .join(
      ', ',
    )}), ${SOURCES.length} sources in step with SOURCE_LIBRARY.md, ${MODELS.list().length} model(s) checked.`,
);
