import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'nucleolus',
  title: 'Nucleolus',
  summary:
    'A dense region inside the nucleus where ribosomal RNA is made and ribosome subunits are put together.',
  level: 'structure',
  category: 'genetic-information',
  explanation: [
    'The nucleolus is a dark, dense patch inside the nucleus that acts as a ribosome workshop.',
    'It is a region of condensed chromatin. Here ribosomal RNA (rRNA) is made and combined with proteins to assemble the two subunits of ribosomes. The finished subunits leave the nucleus through the nuclear pores.',
  ],
  keyTerms: [
    { term: 'Ribosomal RNA (rRNA)', definition: 'The RNA that, together with proteins, makes up ribosomes.' },
    {
      term: 'Ribosomal subunit',
      definition: 'One of the two parts (large and small) that join to make a working ribosome.',
    },
  ],
  relatedConceptIds: ['nucleus', 'chromatin', 'ribosome', 'nuclear-pore'],
  modelStatus: 'illustrative',
  scaleNote: 'Drawn as one solid, glowing body for clarity; the number of nucleoli is not represented.',
  assumptions: ['One nucleolus is shown.'],
  limitations: [
    'The internal structure of the nucleolus is not shown.',
    'Assembly of ribosome subunits is not animated yet.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.3',
      locator: 'The nucleus',
      supports: [
        'The nucleolus is a condensed region of chromatin where rRNA joins proteins to assemble ribosomal subunits.',
        'Ribosomal subunits leave through the nuclear pores.',
      ],
    },
    {
      sourceId: 'S-BIO2E-15.5',
      locator: 'Ribosomes',
      supports: ['In eukaryotes the nucleolus is specialised for synthesising and assembling rRNAs.'],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
