/** Type-only re-exports so UI code never pulls zod into the bundle. */
export type { Concept, ConceptSource, SourceRecord } from './schema';
export type SourceStatus = 'verified' | 'candidate' | 'blocked';
