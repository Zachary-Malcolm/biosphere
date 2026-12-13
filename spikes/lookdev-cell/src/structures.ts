// Spike copy: short, paraphrased, cited to docs/research/SOURCE_LIBRARY.md.
// Review status for everything here: draft. It is NOT the product content store.

export type StructureId =
  | 'plasma-membrane'
  | 'nucleus'
  | 'nuclear-pore'
  | 'nucleolus'
  | 'chromatin'
  | 'rough-er'
  | 'smooth-er'
  | 'golgi'
  | 'mitochondrion'
  | 'lysosome'
  | 'peroxisome'
  | 'vesicle'
  | 'ribosome'
  | 'centrosome'
  | 'microtubule';

export interface StructureInfo {
  id: StructureId;
  name: string;
  group: 'Boundary' | 'Genetic information' | 'Membrane system' | 'Energy' | 'Support & transport';
  oneLine: string;
  scaleNote: string;
  sources: string[];
}

export const STRUCTURES: StructureInfo[] = [
  {
    id: 'plasma-membrane',
    name: 'Plasma membrane',
    group: 'Boundary',
    oneLine:
      'A phospholipid bilayer with embedded proteins that encloses the cell and controls what enters and leaves.',
    scaleNote: 'Real thickness is about 5–10 nm. It is drawn as a glassy shell so you can see inside.',
    sources: ['S-BIO2E-5.1'],
  },
  {
    id: 'nucleus',
    name: 'Nucleus',
    group: 'Genetic information',
    oneLine:
      'Holds the cell’s DNA as chromatin. It is enclosed by a double-membrane nuclear envelope with pores.',
    scaleNote: 'Typical nuclei are 2–10 µm across. Shown here at about 6 µm in a cell about 20 µm across.',
    sources: ['S-BIO2E-4.3', 'S-CBBN-nuclei'],
  },
  {
    id: 'nuclear-pore',
    name: 'Nuclear pores',
    group: 'Genetic information',
    oneLine: 'Openings through both envelope membranes that let molecules such as RNA move between nucleus and cytoplasm.',
    scaleNote: 'Shown much larger and far fewer than in a real nucleus.',
    sources: ['S-BIO2E-4.3'],
  },
  {
    id: 'nucleolus',
    name: 'Nucleolus',
    group: 'Genetic information',
    oneLine: 'A dense region of the nucleus where ribosomal subunits are assembled.',
    scaleNote: 'It has no membrane. Drawn as a solid body for clarity.',
    sources: ['S-BIO2E-4.3'],
  },
  {
    id: 'chromatin',
    name: 'Chromatin',
    group: 'Genetic information',
    oneLine: 'DNA wound together with proteins. Drawn as a few loose strands.',
    scaleNote: 'Real chromatin fills the nucleus far more densely. These strands are a visual cue only.',
    sources: ['S-BIO2E-4.3'],
  },
  {
    id: 'rough-er',
    name: 'Rough endoplasmic reticulum',
    group: 'Membrane system',
    oneLine:
      'Membrane sheets studded with ribosomes on their cytoplasmic face. It makes membrane and secretory proteins.',
    scaleNote: 'Sheets are simplified to a few curved layers around the nucleus.',
    sources: ['S-BIO2E-4.4'],
  },
  {
    id: 'smooth-er',
    name: 'Smooth endoplasmic reticulum',
    group: 'Membrane system',
    oneLine:
      'Tubules with few or no ribosomes. They make lipids and steroids, help detoxify substances and store calcium.',
    scaleNote: 'The tubule network is simplified and far sparser than in real cells.',
    sources: ['S-BIO2E-4.4'],
  },
  {
    id: 'golgi',
    name: 'Golgi apparatus',
    group: 'Membrane system',
    oneLine:
      'A stack of flattened sacs with a cis (receiving) and trans (shipping) face. It modifies proteins and lipids and packages them into vesicles.',
    scaleNote: 'Shown as one stack. Many cells have several stacks or a connected ribbon.',
    sources: ['S-BIO2E-4.4'],
  },
  {
    id: 'mitochondrion',
    name: 'Mitochondria',
    group: 'Energy',
    oneLine:
      'Double-membraned organelles. The folded inner membrane (cristae) is where most of the cell’s ATP is made during aerobic respiration.',
    scaleNote:
      'Textbook size is about 2 × 1 µm, roughly what is shown. Real mammalian cells can have hundreds to thousands, often joined in networks.',
    sources: ['S-BIO2E-4.3', 'S-CBBN-mito'],
  },
  {
    id: 'lysosome',
    name: 'Lysosomes',
    group: 'Membrane system',
    oneLine: 'Membrane-bound sacs of hydrolytic enzymes that break down worn-out parts and engulfed material.',
    scaleNote: 'Size and number vary widely between cell types.',
    sources: ['S-BIO2E-4.4'],
  },
  {
    id: 'peroxisome',
    name: 'Peroxisomes',
    group: 'Membrane system',
    oneLine: 'Single-membrane organelles that carry out oxidation reactions and break down hydrogen peroxide.',
    scaleNote: 'Size and number vary between cell types.',
    sources: ['S-BIO2E-4.3'],
  },
  {
    id: 'vesicle',
    name: 'Vesicles',
    group: 'Support & transport',
    oneLine: 'Small membrane bubbles that carry cargo between compartments, often moving along microtubules.',
    scaleNote: 'Enlarged for visibility.',
    sources: ['S-BIO2E-4.4', 'S-BIO2E-4.5'],
  },
  {
    id: 'ribosome',
    name: 'Ribosomes',
    group: 'Genetic information',
    oneLine: 'Two-subunit machines that build proteins. Some are free in the cytoplasm and some sit on the rough ER.',
    scaleNote:
      'Real ribosomes are about 20–30 nm. In teaching scale they are drawn about 6× larger. Switch to true scale to see them nearly vanish.',
    sources: ['S-BIO2E-4.3', 'S-CBBN-machines'],
  },
  {
    id: 'centrosome',
    name: 'Centrosome',
    group: 'Support & transport',
    oneLine:
      'Near the nucleus, a pair of centrioles (each nine microtubule triplets) at the centre from which microtubules grow.',
    scaleNote: 'Exactly what centrioles do in cell division is still not fully clear.',
    sources: ['S-BIO2E-4.3', 'S-BIO2E-4.5'],
  },
  {
    id: 'microtubule',
    name: 'Microtubules',
    group: 'Support & transport',
    oneLine: 'Hollow tubulin tubes that give the cell shape and act as tracks for moving vesicles and organelles.',
    scaleNote: 'Real diameter is about 25 nm. Drawn thicker in teaching scale.',
    sources: ['S-BIO2E-4.5'],
  },
];

export const STRUCTURE_BY_ID = Object.fromEntries(STRUCTURES.map((s) => [s.id, s])) as Record<
  StructureId,
  StructureInfo
>;
