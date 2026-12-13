import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'vesicle',
  title: 'Vesicles',
  summary:
    'Small membrane sacs that store and carry substances between compartments, often moving along microtubules.',
  level: 'structure',
  category: 'support-transport',
  explanation: [
    "Vesicles are the cell's delivery packages: small sacs of membrane that store substances or carry them from place to place.",
    'Transport vesicles bud off the rough ER carrying proteins to the Golgi, and new vesicles leave the trans face of the Golgi. A vesicle membrane can fuse with the plasma membrane or with other membranes of the endomembrane system, delivering its contents.',
    'Vesicles travel along microtubules, which act as tracks through the cytoplasm.',
  ],
  keyTerms: [
    {
      term: 'Endomembrane system',
      definition:
        'The set of membranes and organelles that includes the nuclear envelope, ER, Golgi, lysosomes, vesicles and plasma membrane (but not mitochondria).',
    },
    {
      term: 'Membrane fusion',
      definition: 'Two membranes joining into one, so the contents of a vesicle are released.',
    },
  ],
  relatedConceptIds: ['rough-er', 'golgi', 'microtubule', 'plasma-membrane', 'lysosome'],
  modelStatus: 'illustrative',
  scaleNote: 'Vesicles are enlarged so they are visible at whole-cell scale.',
  assumptions: ['A few vesicles are shown moving along chosen microtubules to suggest traffic.'],
  limitations: [
    'Budding and fusion are not shown.',
    'The speed and number of moving vesicles are not measured values.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.4',
      locator: 'Vesicles and vacuoles; The endomembrane system; The Golgi apparatus',
      supports: [
        'Vesicles are membrane-bound sacs that function in storage and transport.',
        'Vesicle membranes can fuse with the plasma membrane or other endomembrane membranes.',
        'Transport vesicles bud from the rough ER; the Golgi trans face releases vesicles.',
        'The endomembrane system includes the nuclear envelope, lysosomes, vesicles, ER, Golgi and plasma membrane.',
      ],
    },
    {
      sourceId: 'S-BIO2E-4.5',
      locator: 'Microtubules',
      supports: ['Microtubules provide tracks along which vesicles move.'],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
