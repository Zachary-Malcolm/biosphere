import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'nucleus',
  title: 'Nucleus',
  summary: "The compartment that holds the cell's DNA, wrapped in a double-membrane envelope with pores.",
  level: 'organelle',
  category: 'genetic-information',
  explanation: [
    "The nucleus stores the cell's DNA. Keeping DNA in its own compartment separates it from the rest of the cell.",
    'It is enclosed by the nuclear envelope, which is a double membrane: an inner and an outer membrane, each a phospholipid bilayer. Pores through the envelope control which ions, molecules and RNA pass between the inside of the nucleus (the nucleoplasm) and the cytoplasm.',
    'Inside, DNA is packed together with proteins as chromatin. A dense region called the nucleolus assembles the parts of ribosomes. The outer membrane of the envelope carries ribosomes and is continuous with the endoplasmic reticulum.',
    'Nuclei are typically 2–10 µm across.',
  ],
  keyTerms: [
    { term: 'Nuclear envelope', definition: 'The double membrane that surrounds the nucleus.' },
    { term: 'Nucleoplasm', definition: 'The material inside the nucleus.' },
    { term: 'Chromatin', definition: 'DNA together with the proteins it is packed with.' },
  ],
  relatedConceptIds: ['nuclear-pore', 'nucleolus', 'chromatin', 'rough-er', 'ribosome', 'animal-cell'],
  modelStatus: 'illustrative',
  scaleNote:
    'The model nucleus is about 6 µm across in a cell about 20 µm across, inside the typical 2–10 µm range.',
  assumptions: ['The nucleus is drawn as a sphere near the centre of the cell.'],
  limitations: [
    'The two envelope membranes are drawn as one translucent shell.',
    'The inside is simplified to a few chromatin strands and one nucleolus.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.3',
      locator: 'The nucleus',
      supports: [
        'The nuclear envelope is a double membrane; both membranes are phospholipid bilayers.',
        'Nuclear pores control passage of ions, molecules and RNA between nucleoplasm and cytoplasm.',
        'The nucleus contains chromatin and the nucleolus, where ribosomal subunits are assembled.',
        'Ribosomes can attach to the outer membrane of the nuclear envelope.',
      ],
    },
    {
      sourceId: 'S-BIO2E-4.4',
      locator: 'The endoplasmic reticulum',
      supports: ['The ER membrane is continuous with the nuclear envelope.'],
    },
    {
      sourceId: 'S-CBBN-nuclei',
      supports: ['Nucleus diameter is typically 2–10 µm.'],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
