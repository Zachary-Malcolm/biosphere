import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'centrosome',
  title: 'Centrosome',
  summary:
    'The microtubule-organising centre of an animal cell, near the nucleus, containing a pair of centrioles.',
  level: 'structure',
  category: 'support-transport',
  explanation: [
    "The centrosome is the animal cell's main microtubule-organising centre: the place microtubules grow out from. It sits close to the nucleus.",
    'It contains two centrioles at right angles to each other. Each centriole is a cylinder made of nine triplets of microtubules.',
    'The centrosome copies itself before a cell divides, and the centrioles seem to play some part in pulling the copied chromosomes apart. Their exact role is still unclear, because cells without a centrosome can still divide. Plant cells divide without centrosomes.',
  ],
  keyTerms: [
    { term: 'Microtubule-organising centre', definition: 'A structure from which microtubules grow.' },
    {
      term: 'Centriole',
      definition: 'A small cylinder of nine microtubule triplets; the centrosome contains two.',
    },
  ],
  relatedConceptIds: ['microtubule', 'nucleus', 'chromatin'],
  modelStatus: 'illustrative',
  scaleNote: 'The centrioles are enlarged so their arrangement at right angles can be seen.',
  assumptions: ['The cell is shown between divisions, with one centrosome.'],
  limitations: [
    'The nine-triplet structure of each centriole is simplified.',
    'The material surrounding the centrioles is not shown.',
    'Cell division is not shown.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.3',
      locator: 'The centrosome; Table 4.1',
      supports: [
        'The centrosome is a microtubule-organising centre near the nuclei of animal cells.',
        'It contains two centrioles perpendicular to each other, each a cylinder of nine microtubule triplets.',
        'The centrosome replicates before division; centrioles appear to have some role in pulling duplicated chromosomes apart.',
        'The exact function is unclear because cells without a centrosome can still divide.',
        'Plant cells lack centrosomes.',
      ],
    },
    {
      sourceId: 'S-BIO2E-4.5',
      locator: 'Microtubules',
      supports: ['In animal cells microtubules originate from the centrosome.'],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
