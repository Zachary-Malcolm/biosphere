import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'microtubule',
  title: 'Microtubules',
  summary:
    'Hollow tubes of tubulin that help the cell keep its shape, act as tracks for vesicles and separate chromosomes.',
  level: 'structure',
  category: 'support-transport',
  explanation: [
    "Microtubules are fibres of the cell's internal scaffolding, the cytoskeleton. They help the cell resist being squashed and act as tracks along which vesicles move.",
    'Each microtubule is a hollow tube about 25 nm across. Its wall is built from pairs of two proteins, α-tubulin and β-tubulin, joined in long chains. Microtubules can come apart and rebuild quickly.',
    'In animal cells they grow out from the centrosome. When a cell divides, microtubules pull the copied chromosomes to opposite ends of the cell.',
  ],
  keyTerms: [
    {
      term: 'Cytoskeleton',
      definition: 'The network of protein fibres inside a cell that gives it shape and moves things around.',
    },
    { term: 'Tubulin', definition: 'The protein that microtubules are built from, in α and β forms.' },
    {
      term: 'Dimer',
      definition: 'A unit made of two molecules joined together, such as one α-tubulin and one β-tubulin.',
    },
  ],
  relatedConceptIds: ['centrosome', 'vesicle', 'chromatin'],
  modelStatus: 'illustrative',
  scaleNote:
    'Real microtubules are about 25 nm across; they are drawn about four times thicker so you can see them.',
  assumptions: ['A few dozen microtubules run from the centrosome towards the plasma membrane.'],
  limitations: [
    'The other fibres of the cytoskeleton, such as microfilaments, are not drawn.',
    'Microtubules are shown as fixed; their growing and shrinking is not animated.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.5',
      locator: 'Microtubules; Figure 4.25',
      supports: [
        'Microtubules are hollow tubes of polymerised α- and β-tubulin dimers, about 25 nm in diameter.',
        'Microtubules help the cell resist compression and provide tracks for vesicle movement.',
        'Microtubules disassemble and reform quickly.',
        'They pull replicated chromosomes to opposite ends of a dividing cell.',
        'In animal cells microtubules originate from the centrosome.',
      ],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
