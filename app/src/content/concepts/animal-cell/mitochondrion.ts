import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'mitochondrion',
  title: 'Mitochondria',
  summary:
    "Double-membrane organelles that make ATP, the cell's main energy-carrying molecule, through cellular respiration.",
  level: 'organelle',
  category: 'energy',
  explanation: [
    'Mitochondria (singular: mitochondrion) make ATP, the molecule the cell uses to carry energy for its work, through a process called cellular respiration.',
    'Each mitochondrion is an oval-shaped organelle with two membranes. The inner membrane is folded into cristae, and the space inside the folds is the matrix. Mitochondria have their own DNA and their own ribosomes.',
    'Muscle cells have a very high concentration of mitochondria. Textbook drawings show them about 2 µm long and 1 µm wide, but in many cells they join into networks tens of micrometres long. A mammalian cell is estimated to contain roughly 1,000–10,000, though counting is difficult when they are joined up.',
  ],
  keyTerms: [
    { term: 'ATP (adenosine triphosphate)', definition: "The cell's main energy-carrying molecule." },
    {
      term: 'Cellular respiration',
      definition:
        'The series of reactions by which cells make ATP. It has its own journey in the Process Library.',
    },
    { term: 'Cristae', definition: 'Folds of the inner mitochondrial membrane.' },
    { term: 'Matrix', definition: 'The space enclosed by the inner mitochondrial membrane.' },
  ],
  relatedConceptIds: ['animal-cell', 'ribosome'],
  modelStatus: 'illustrative',
  scaleNote:
    'Each mitochondrion is drawn about 2 × 1 µm, matching the textbook shape. The model shows fewer than twenty, separate rather than networked.',
  assumptions: ['Mitochondria are drawn as separate capsules with simplified cristae.'],
  limitations: [
    'Real mitochondria often join into networks; the model shows fixed, separate capsules.',
    'The number shown is far below the estimated count for a mammalian cell.',
    'Respiration itself is not shown here; it will have its own journey.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.3',
      locator: 'Mitochondria',
      supports: [
        'Mitochondria make ATP through cellular respiration.',
        'They are oval-shaped, double-membrane organelles.',
        'Inner membrane folds are cristae; the space inside is the matrix.',
        'Mitochondria have their own DNA and ribosomes.',
        'Muscle cells have a very high concentration of mitochondria.',
      ],
    },
    {
      sourceId: 'S-CBBN-mito',
      supports: [
        'The textbook mitochondrion is about 2 µm × 1 µm.',
        'Mitochondrial networks can span tens of micrometres.',
        'A mammalian cell has roughly 10³–10⁴ mitochondria, though counting is ambiguous.',
      ],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
