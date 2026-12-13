import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'rough-er',
  title: 'Rough endoplasmic reticulum',
  summary:
    'Membranes studded with ribosomes that make and modify proteins and make phospholipids for membranes.',
  level: 'organelle',
  category: 'membrane-system',
  explanation: [
    'The rough endoplasmic reticulum (rough ER) is a protein-making and protein-finishing area of membranes around the nucleus. It looks "rough" because ribosomes are attached to the side of its membranes that faces the cytoplasm.',
    'Proteins made by these ribosomes pass into the rough ER, where they can be folded or have side chains added. Many are destined for membranes, such as the ER itself or other organelles, or for secretion out of the cell, for example protein hormones and enzymes. The finished proteins leave in transport vesicles that bud off the membrane.',
    'The rough ER also makes phospholipids for cell membranes. Its membrane is continuous with the nuclear envelope.',
  ],
  keyTerms: [
    {
      term: 'Endoplasmic reticulum (ER)',
      definition: 'A network of membranes inside the cell; part of the endomembrane system.',
    },
    {
      term: 'Secretion',
      definition: 'Release of a substance, such as a hormone or enzyme, out of the cell.',
    },
    {
      term: 'Transport vesicle',
      definition: 'A small membrane sac that carries molecules from one compartment to another.',
    },
  ],
  relatedConceptIds: ['ribosome', 'smooth-er', 'golgi', 'vesicle', 'nucleus'],
  modelStatus: 'illustrative',
  scaleNote: 'The real network of membranes is simplified to a few curved layers around the nucleus.',
  assumptions: ['The rough ER is drawn wrapped around the nucleus, joined to the envelope.'],
  limitations: [
    'The internal space of the ER and its connections are not shown.',
    'Protein processing and vesicle budding are not animated yet.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.4',
      locator: 'The endoplasmic reticulum: rough ER',
      supports: [
        'Ribosomes attached to the cytoplasmic surface give the rough ER its studded appearance.',
        'The rough ER modifies proteins by folding or adding side chains and sends them on in transport vesicles.',
        'Its proteins go to membranes (ER and other organelles) or are secreted, for example protein hormones and enzymes.',
        'The rough ER makes phospholipids for cell membranes.',
        'The ER membrane is continuous with the nuclear envelope.',
      ],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
