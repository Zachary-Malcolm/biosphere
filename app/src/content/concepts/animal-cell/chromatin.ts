import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'chromatin',
  title: 'Chromatin',
  summary: 'DNA packed together with proteins inside the nucleus.',
  level: 'structure',
  category: 'genetic-information',
  explanation: [
    "Chromatin is the cell's DNA together with the proteins it is wrapped around and packed with.",
    'Between cell divisions, individual chromosomes cannot be told apart. When the cell prepares to divide, the chromatin condenses into chromosomes that are visible under a microscope. "Chromatin" describes the material in either state.',
  ],
  keyTerms: [
    {
      term: 'Chromosome',
      definition:
        'One long DNA molecule with its proteins; visible as a separate body when the cell prepares to divide.',
    },
    { term: 'Condense', definition: 'To pack more tightly.' },
  ],
  relatedConceptIds: ['nucleus', 'nucleolus'],
  modelStatus: 'illustrative',
  scaleNote:
    'A few loose strands act as a visual cue; real chromatin fills the nucleus and is not arranged like this.',
  assumptions: ['The cell is shown between divisions, so no chromosomes are drawn.'],
  limitations: [
    'The DNA–protein packing is not shown.',
    'The strands do not represent particular chromosomes.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.3',
      locator: 'Chromatin and chromosomes',
      supports: [
        'Chromatin is DNA together with associated proteins.',
        'Chromosomes are only visible and distinguishable when the cell is getting ready to divide.',
        'Chromatin describes the material whether condensed or decondensed.',
      ],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
