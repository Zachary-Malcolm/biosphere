import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'golgi',
  title: 'Golgi apparatus',
  summary:
    'A stack of flattened membrane sacs that modifies, sorts and packages proteins and lipids, then ships them in vesicles.',
  level: 'organelle',
  category: 'membrane-system',
  explanation: [
    "The Golgi apparatus is the cell's sorting and dispatch centre for proteins and lipids that arrive from the ER.",
    'It is a series of flattened membrane sacs (cisternae). Vesicles from the ER arrive at the receiving side, the cis face. As the contents move through, they are modified, sorted, tagged and packaged. Vesicles leave from the shipping side, the trans face.',
    'Outgoing vesicles either deliver their contents to other parts of the cell or fuse with the plasma membrane and release their contents outside the cell.',
  ],
  keyTerms: [
    { term: 'Cisternae', definition: 'The flattened membrane sacs that make up the Golgi stack.' },
    { term: 'Cis face', definition: 'The receiving side of the Golgi, facing the ER.' },
    { term: 'Trans face', definition: 'The shipping side of the Golgi, where vesicles leave.' },
  ],
  relatedConceptIds: ['rough-er', 'vesicle', 'plasma-membrane', 'lysosome'],
  modelStatus: 'illustrative',
  scaleNote:
    'Drawn as a single stack; the number and arrangement of Golgi stacks in real cells are not represented.',
  assumptions: [
    'The Golgi is drawn as one stack in the cytoplasm, turned so its layers can be seen edge-on.',
  ],
  limitations: [
    'The chemical changes made to proteins and lipids are not shown.',
    'Vesicle traffic to and from the Golgi is not animated yet.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.4',
      locator: 'The Golgi apparatus; Figure 4.18',
      supports: [
        'The Golgi is a series of flattened membranous sacs (cisternae in the figure).',
        'The cis face receives vesicles from the ER and the trans face releases vesicles.',
        'The Golgi modifies, sorts, tags and packages proteins and lipids.',
        'Outgoing vesicles deliver contents to other parts of the cell or fuse with the plasma membrane and release contents outside.',
      ],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
