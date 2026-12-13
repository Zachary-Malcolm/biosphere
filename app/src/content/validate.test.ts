import { CONCEPTS } from './concepts';
import { SOURCES } from './sources';
import { validateContent } from './validate';
import { compareWithLibrary, parseLibraryIds } from './library';
import type { ConceptInput } from './define';
import type { SourceRecord } from './schema';

const source = (id: string, status: SourceRecord['status'] = 'verified'): SourceRecord => ({
  id,
  title: `Title ${id}`,
  publisher: 'Test Press',
  url: 'https://example.org/page',
  accessedAt: '2026-12-13',
  status,
});
const SRC = [source('S-TEST-1'), source('C-TEST-2', 'candidate'), source('S-TEST-3', 'blocked')];

const concept = (over: Partial<ConceptInput> = {}): ConceptInput => ({
  id: 'thing',
  title: 'Thing',
  summary: 'A thing used in tests only.',
  level: 'organelle',
  category: 'cell',
  explanation: ['A plain first sentence about the thing, then detail.'],
  keyTerms: [{ term: 'Thing', definition: 'A test object.' }],
  relatedConceptIds: [],
  modelStatus: 'illustrative',
  assumptions: ['An assumption.'],
  limitations: ['A limitation.'],
  sources: [{ sourceId: 'S-TEST-1', supports: ['The claim.'] }],
  reviewStatus: 'source_checked',
  lastReviewed: '2026-12-13',
  ...over,
});

const messages = (concepts: unknown[]) =>
  validateContent(concepts, SRC).map((i) => `${i.path}: ${i.message}`);

describe('validateContent', () => {
  it('accepts a well-formed set', () => {
    expect(messages([concept(), concept({ id: 'other', relatedConceptIds: ['thing'] })])).toEqual([]);
  });

  it('catches a broken related ID', () => {
    expect(messages([concept({ relatedConceptIds: ['no-such-thing'] })])).toEqual([
      'relatedConceptIds.0: Unknown related concept "no-such-thing"',
    ]);
  });

  it('catches an unknown source', () => {
    const out = messages([concept({ sources: [{ sourceId: 'S-NOPE', supports: ['x claim'] }] })]);
    expect(out).toContain('sources.0.sourceId: Unknown source "S-NOPE"');
  });

  it('catches an empty limitations list', () => {
    expect(messages([concept({ limitations: [] })])).toEqual([
      'limitations: Every concept states at least one limitation',
    ]);
  });

  it('catches an invalid review status', () => {
    const out = messages([concept({ reviewStatus: 'approved' as never })]);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatch(/^reviewStatus:/);
  });

  it('refuses expert_reviewed without a named reviewer', () => {
    expect(messages([concept({ reviewStatus: 'expert_reviewed' })])).toEqual([
      'reviewedBy: expert_reviewed requires a named reviewer (reviewedBy)',
    ]);
  });

  it('rejects a concept citing only non-verified sources, and non-draft concepts citing any', () => {
    const onlyCandidate = concept({ sources: [{ sourceId: 'C-TEST-2', supports: ['x claim'] }] });
    expect(messages([onlyCandidate])).toEqual([
      'sources.0.sourceId: "C-TEST-2" is candidate; only draft concepts may cite non-verified sources',
      'sources: Cites no verified source',
    ]);
    expect(messages([{ ...onlyCandidate, reviewStatus: 'draft' }])).toEqual([
      'sources: Cites no verified source',
    ]);
  });

  it('catches duplicate IDs and bad dates', () => {
    expect(messages([concept(), concept()])).toEqual(['id: Duplicate concept ID']);
    expect(messages([concept({ lastReviewed: '13/12/2026' })])[0]).toMatch(/^lastReviewed:/);
  });
});

describe('real content', () => {
  it('passes validation', () => {
    expect(validateContent(CONCEPTS, SOURCES)).toEqual([]);
  });

  it('has the animal cell plus its 15 structures, none above source_checked', () => {
    expect(CONCEPTS).toHaveLength(16);
    expect(CONCEPTS.every((c) => c.reviewStatus !== 'expert_reviewed')).toBe(true);
  });
});

describe('source library parsing', () => {
  it('reads IDs from table rows only', () => {
    const md = '## S-FAMILY: heading\n| S-A-1 | x |\n| C-B | y |\nlicence CC BY-NC-SA\n| ID | Source |';
    expect([...parseLibraryIds(md)]).toEqual(['S-A-1', 'C-B']);
    expect(compareWithLibrary(new Set(['S-A-1']), ['S-A-1', 'S-X'])).toEqual({
      missingFromRegistry: [],
      missingFromLibrary: ['S-X'],
    });
  });
});
