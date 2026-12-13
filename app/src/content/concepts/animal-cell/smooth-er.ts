import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'smooth-er',
  title: 'Smooth endoplasmic reticulum',
  summary:
    'ER membranes with few or no ribosomes that make lipids, carbohydrates and steroid hormones, detoxify and store calcium.',
  level: 'organelle',
  category: 'membrane-system',
  explanation: [
    'The smooth endoplasmic reticulum (smooth ER) carries on from the rough ER but has few or no ribosomes on it, so it looks smooth.',
    'Its jobs include making carbohydrates, lipids and steroid hormones, breaking down medications and poisons (detoxification), and storing calcium ions. In muscle cells a specialised smooth ER, the sarcoplasmic reticulum, stores the calcium used in contraction.',
  ],
  keyTerms: [
    { term: 'Steroid hormone', definition: 'A hormone built from lipids, made by the smooth ER.' },
    {
      term: 'Detoxification',
      definition: 'Breaking down harmful substances such as medications and poisons.',
    },
    {
      term: 'Sarcoplasmic reticulum',
      definition: 'The specialised smooth ER of muscle cells, which stores calcium for contraction.',
    },
  ],
  relatedConceptIds: ['rough-er', 'golgi'],
  modelStatus: 'illustrative',
  scaleNote: 'Drawn as a sparse set of tubes; the real amount and layout of smooth ER is not represented.',
  assumptions: ['The smooth ER is drawn as a loose set of tubes in the cytoplasm.'],
  limitations: [
    'The model shows one modest amount of smooth ER, not the amount in any particular cell type.',
    'None of its chemical reactions are shown.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.4',
      locator: 'The endoplasmic reticulum: smooth ER',
      supports: [
        'The smooth ER is continuous with the rough ER but has few or no ribosomes.',
        'Its functions include synthesis of carbohydrates, lipids and steroid hormones, detoxification of medications and poisons, and storing calcium ions.',
        'In muscle cells the sarcoplasmic reticulum stores calcium for contraction.',
      ],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
