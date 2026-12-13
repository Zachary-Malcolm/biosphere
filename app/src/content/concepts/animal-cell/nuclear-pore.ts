import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'nuclear-pore',
  title: 'Nuclear pores',
  summary: 'Openings in the nuclear envelope that control what passes between the nucleus and the cytoplasm.',
  level: 'structure',
  category: 'genetic-information',
  explanation: [
    'Nuclear pores are gateways through the envelope around the nucleus. They decide which ions, molecules and RNA can pass between the nucleoplasm and the cytoplasm.',
    'Ribosomal subunits, built in the nucleolus, leave the nucleus through these pores.',
  ],
  keyTerms: [
    {
      term: 'Nuclear pore',
      definition: 'An opening in the nuclear envelope that controls traffic in and out of the nucleus.',
    },
    {
      term: 'RNA',
      definition:
        'Ribonucleic acid; molecules copied from DNA that, among other jobs, carry instructions for making proteins.',
    },
  ],
  relatedConceptIds: ['nucleus', 'nucleolus', 'ribosome'],
  modelStatus: 'illustrative',
  scaleNote:
    'Pores are enlarged and spaced out for visibility; their real size and number are not represented.',
  assumptions: ['Pores are drawn as simple rings spread evenly over the envelope.'],
  limitations: [
    'The protein structure of the pore is not shown.',
    'Traffic through the pores is not animated yet.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.3',
      locator: 'The nucleus',
      supports: [
        'Nuclear pores control passage of ions, molecules and RNA between nucleoplasm and cytoplasm.',
        'Ribosomal subunits are transported out of the nucleus through the nuclear pores.',
      ],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
