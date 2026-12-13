import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'animal-cell',
  title: 'Animal cell',
  summary:
    'The basic living unit of an animal: a membrane-bound package of cytoplasm and organelles, with its DNA kept in a nucleus.',
  level: 'cell',
  category: 'cell',
  explanation: [
    "An animal cell is a tiny, self-contained compartment wrapped in a thin membrane. Inside, jobs are split between specialised structures called organelles, and the cell's DNA is kept apart in a nucleus. Cells built this way are called eukaryotic.",
    'Unlike plant cells, animal cells have no cell wall, so the plasma membrane is the outer boundary. Everything between that membrane and the nuclear envelope is the cytoplasm: organelles suspended in a gel-like fluid called the cytosol, together with the cytoskeleton and dissolved substances such as sugars, amino acids and ions. Water makes up about 70–80% of the cytoplasm.',
    'Animal cells vary a lot in size. A commonly studied human cell line (HeLa) measures roughly 20 µm across when the cells are packed together, and volumes can differ about tenfold even within a single cell type.',
  ],
  keyTerms: [
    {
      term: 'Eukaryotic cell',
      definition:
        'A cell whose DNA is held inside a membrane-bound nucleus and which has other membrane-bound organelles.',
    },
    { term: 'Organelle', definition: 'A structure inside a cell that carries out a particular job.' },
    { term: 'Cytoplasm', definition: 'Everything between the plasma membrane and the nuclear envelope.' },
    { term: 'Cytosol', definition: 'The gel-like fluid of the cytoplasm in which organelles are suspended.' },
  ],
  relatedConceptIds: [
    'plasma-membrane',
    'nucleus',
    'nuclear-pore',
    'nucleolus',
    'chromatin',
    'rough-er',
    'smooth-er',
    'golgi',
    'mitochondrion',
    'lysosome',
    'peroxisome',
    'vesicle',
    'ribosome',
    'centrosome',
    'microtubule',
  ],
  modelStatus: 'illustrative',
  scaleNote:
    'The model cell is about 20 µm across. Organelle sizes are roughly proportionate, except ribosomes and microtubules, which are drawn several times larger so you can see them.',
  assumptions: [
    'The model shows a generic animal cell, not a cell from a particular tissue.',
    'Organelles are arranged by a fixed random layout that keeps the nucleus near the centre; real arrangements differ from cell to cell.',
    'The scene is a still snapshot. In a living cell, organelles and molecules move constantly.',
  ],
  limitations: [
    'Organelle counts are reduced so the scene stays readable and runs on ordinary devices.',
    'The cytosol is drawn as empty space; the dissolved substances and most of the cytoskeleton are not shown.',
    'Specialised cells, such as muscle cells or neurons, look very different from this generic model.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.3',
      locator: 'Eukaryotic cells; The cytoplasm; Table 4.1',
      supports: [
        'Eukaryotic cells keep their DNA in a membrane-bound nucleus and have membrane-bound organelles.',
        'Animal cells lack a cell wall.',
        'The cytoplasm lies between the plasma membrane and the nuclear envelope and is 70–80% water.',
        'The cytoplasm contains organelles in the cytosol, the cytoskeleton and dissolved chemicals including sugars, amino acids and ions.',
      ],
    },
    {
      sourceId: 'S-CBBN-human',
      supports: [
        'HeLa cells are about 20 µm across at confluence.',
        'Cell volume can vary about tenfold within some cell types.',
      ],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
