import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'lysosome',
  title: 'Lysosomes',
  summary:
    'Acidic membrane sacs of digestive enzymes that break down large molecules, worn-out organelles and engulfed material.',
  level: 'organelle',
  category: 'membrane-system',
  explanation: [
    "Lysosomes are the cell's digestion and recycling compartments.",
    'They contain hydrolytic enzymes that break down proteins, polysaccharides, lipids, nucleic acids and even worn-out organelles. These enzymes work at a lower pH than the cytoplasm, so the inside of a lysosome is more acidic.',
    'Lysosomes also destroy material the cell takes in. In an immune cell called a macrophage, a vesicle holding an engulfed pathogen fuses with a lysosome, and the enzymes break the pathogen down. Animal cells have lysosomes; most plant cells do not.',
  ],
  keyTerms: [
    { term: 'Hydrolytic enzyme', definition: 'An enzyme that breaks molecules apart using water.' },
    { term: 'pH', definition: 'A measure of acidity; a lower pH means more acidic.' },
    { term: 'Macrophage', definition: 'An immune cell that engulfs and destroys pathogens.' },
  ],
  relatedConceptIds: ['vesicle', 'golgi', 'peroxisome'],
  modelStatus: 'illustrative',
  scaleNote: 'Size and number vary between cell types; the model shows only a handful of small spheres.',
  assumptions: ['Lysosomes are drawn as simple spheres scattered through the cytoplasm.'],
  limitations: [
    'Digestion and fusion with vesicles are not animated yet.',
    'The acidity of the interior is not represented visually.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.4',
      locator: 'Lysosomes',
      supports: [
        'Lysosome enzymes break down proteins, polysaccharides, lipids, nucleic acids and worn-out organelles.',
        'The enzymes are hydrolytic and work at a lower pH than the cytoplasm, so the interior is more acidic.',
        'In a macrophage, a vesicle containing an engulfed pathogen fuses with a lysosome, whose enzymes destroy it.',
        'Animal cells have lysosomes; most plant cells do not.',
      ],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
