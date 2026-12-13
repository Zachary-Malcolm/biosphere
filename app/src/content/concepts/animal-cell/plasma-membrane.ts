import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'plasma-membrane',
  title: 'Plasma membrane',
  summary:
    "The cell's outer boundary: a double layer of phospholipids with proteins in it, controlling what enters and leaves.",
  level: 'structure',
  category: 'boundary',
  explanation: [
    'The plasma membrane is the thin skin that separates the inside of the cell from its surroundings. It controls the movement of substances such as ions, water, oxygen and organic molecules in and out.',
    'It is built from a phospholipid bilayer. Each phospholipid has a water-loving (hydrophilic) head and water-fearing (hydrophobic) tails. In the bilayer the tails face each other in the middle, and the heads face the watery fluid on each side.',
    'Proteins sit in the bilayer. Integral proteins are built into it, and some cross from one side to the other. Peripheral proteins attach to the inner or outer surface. Animal cell membranes also contain cholesterol. Carbohydrate chains are found only on the outer surface, attached to proteins (glycoproteins) or lipids (glycolipids); together they form the glycocalyx.',
    'In the fluid mosaic model, the lipids and proteins are not fixed in place: they can move somewhat relative to one another. The whole membrane is only 5–10 nm thick.',
  ],
  keyTerms: [
    {
      term: 'Phospholipid bilayer',
      definition:
        'Two layers of phospholipids arranged tail to tail, forming the basic structure of cell membranes.',
    },
    { term: 'Hydrophilic / hydrophobic', definition: 'Attracted to water / repelled by water.' },
    { term: 'Integral protein', definition: 'A protein built into the membrane; some span it completely.' },
    {
      term: 'Peripheral protein',
      definition: 'A protein attached to the inner or outer surface of the membrane.',
    },
    {
      term: 'Glycocalyx',
      definition: 'The coat of carbohydrate chains on the outer surface of the membrane.',
    },
    {
      term: 'Fluid mosaic model',
      definition:
        'The description of a membrane as a mosaic of lipids and proteins that can move relative to one another.',
    },
  ],
  relatedConceptIds: ['animal-cell', 'vesicle', 'ribosome'],
  modelStatus: 'illustrative',
  scaleNote:
    'Real membranes are 5–10 nm thick, far too thin to see at this scale. The model draws the membrane as a glowing glassy shell so you can see inside.',
  assumptions: ['The membrane is shown as one continuous, smooth surface.'],
  limitations: [
    'No individual phospholipids, proteins, cholesterol or carbohydrate chains are drawn.',
    'The slightly flattened sphere was chosen for clarity; it is not the shape of a particular cell type.',
    'Movement of substances across the membrane is not shown yet.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.3',
      locator: 'The plasma membrane',
      supports: [
        'The plasma membrane is a phospholipid bilayer with embedded proteins separating the cell contents from the surroundings.',
        'It controls the passage of organic molecules, ions, water and oxygen.',
      ],
    },
    {
      sourceId: 'S-BIO2E-5.1',
      locator: 'Fluid mosaic model; Phospholipids; Proteins; Carbohydrates',
      supports: [
        'Phospholipid tails face each other and heads face the aqueous fluid on both sides.',
        'Integral proteins integrate into the membrane, some spanning it; peripheral proteins attach to its surfaces.',
        'Cholesterol is a component of animal cell membranes.',
        'Carbohydrates are always on the exterior surface, bound to proteins or lipids, forming the glycocalyx.',
        'Membrane components can move somewhat relative to one another.',
        'Plasma membranes are 5 to 10 nm thick.',
      ],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
