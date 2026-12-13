import { z } from 'zod';

/**
 * Content schema. Based on docs/specs/05_CONTENT_SCHEMA.md, with documented extensions:
 *  - `level` adds 'structure' (subcellular structures that are not membrane-bound organelles).
 *  - `keyTerms` carry definitions (D1: define unfamiliar terms).
 *  - `sources` reference the typed source registry by ID instead of repeating bibliographic data.
 *  - `explanation` is an array of paragraphs.
 *  - `scaleNote` states how the 3D representation departs from real size or number.
 *  - `reviewedBy` is required for `expert_reviewed` (decision D6).
 */

export const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isoDate = z.iso.date();

export const ModelStatus = z.enum(['illustrative', 'qualitative', 'quantitative']);
export const ReviewStatus = z.enum(['draft', 'source_checked', 'expert_reviewed']);
export const Level = z.enum(['organism', 'cell', 'organelle', 'structure', 'molecule', 'process']);
export const Category = z.enum([
  'cell',
  'boundary',
  'genetic-information',
  'membrane-system',
  'energy',
  'metabolism',
  'support-transport',
]);

export const SourceStatus = z.enum(['verified', 'candidate', 'blocked']);

export const SourceRecordSchema = z.object({
  id: z.string().regex(/^[SC]-[A-Z0-9]+(?:[-.][A-Za-z0-9]+)*$/, 'Source IDs look like S-BIO2E-4.3'),
  title: z.string().min(1),
  /** Book or site the page belongs to. */
  container: z.string().min(1).optional(),
  authors: z.string().min(1).optional(),
  publisher: z.string().min(1),
  url: z.url(),
  accessedAt: isoDate,
  licence: z.string().min(1).optional(),
  status: SourceStatus,
  note: z.string().optional(),
});
export type SourceRecord = z.infer<typeof SourceRecordSchema>;

export const ConceptSourceSchema = z.object({
  sourceId: z.string().min(1),
  /** Section, figure or vignette within the source. */
  locator: z.string().min(1).optional(),
  /** The specific claims in this concept that this source supports (paraphrased). */
  supports: z.array(z.string().min(3)).min(1),
});
export type ConceptSource = z.infer<typeof ConceptSourceSchema>;

export const KeyTermSchema = z.object({
  term: z.string().min(1),
  definition: z.string().min(5),
});

export const ConceptSchema = z
  .object({
    id: z.string().regex(ID_PATTERN, 'IDs are kebab-case, e.g. rough-er'),
    title: z.string().min(1),
    /** One plain-language sentence. */
    summary: z.string().min(10).max(220),
    level: Level,
    category: Category,
    /** Paragraphs. The first opens with a plain-language sentence; detail follows (D1). */
    explanation: z.array(z.string().min(20)).min(1),
    keyTerms: z.array(KeyTermSchema).min(1),
    relatedConceptIds: z.array(z.string()),
    modelStatus: ModelStatus,
    scaleNote: z.string().min(10).optional(),
    assumptions: z.array(z.string().min(5)).min(1, 'Every concept states at least one assumption'),
    limitations: z.array(z.string().min(5)).min(1, 'Every concept states at least one limitation'),
    sources: z.array(ConceptSourceSchema).min(1, 'Every concept cites at least one source'),
    reviewStatus: ReviewStatus,
    reviewedBy: z.string().min(1).optional(),
    lastReviewed: isoDate,
  })
  .refine((c) => c.reviewStatus !== 'expert_reviewed' || !!c.reviewedBy, {
    message: 'expert_reviewed requires a named reviewer (reviewedBy)',
    path: ['reviewedBy'],
  });

export type Concept = z.infer<typeof ConceptSchema>;
