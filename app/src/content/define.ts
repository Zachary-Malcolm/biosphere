import type { z } from 'zod';
import type { ConceptSchema } from './schema';

/** Authoring type for concept records (type-only: zod stays out of the app bundle). */
export type ConceptInput = z.input<typeof ConceptSchema>;

export const REVIEWED_ON = '2026-12-13';

/** Identity helper that gives authoring files type checking and autocompletion. */
export const defineConcept = (c: ConceptInput): ConceptInput => c;
