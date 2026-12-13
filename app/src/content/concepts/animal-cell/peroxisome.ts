import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'peroxisome',
  title: 'Peroxisomes',
  summary:
    'Small single-membrane organelles that break down fatty acids and amino acids, detoxify poisons and destroy hydrogen peroxide.',
  level: 'organelle',
  category: 'metabolism',
  explanation: [
    'Peroxisomes are small, round organelles, each enclosed by a single membrane, that carry out oxidation reactions.',
    'These reactions break down fatty acids and amino acids and detoxify many poisons; in liver cells, peroxisomes help detoxify alcohol. Many of the reactions produce hydrogen peroxide. Enzymes inside the peroxisome break it down into water and oxygen.',
  ],
  keyTerms: [
    {
      term: 'Oxidation reaction',
      definition: 'A reaction in which a molecule loses electrons, often by combining with oxygen.',
    },
    {
      term: 'Hydrogen peroxide',
      definition: 'H₂O₂, a reactive by-product that peroxisome enzymes break down into water and oxygen.',
    },
    { term: 'Fatty acid', definition: 'A long hydrocarbon chain that forms part of many lipids.' },
  ],
  relatedConceptIds: ['lysosome', 'mitochondrion'],
  modelStatus: 'illustrative',
  scaleNote: 'Size and number vary between cell types; the model shows only a handful.',
  assumptions: [
    'Peroxisomes are drawn as small, slightly denser spheres than lysosomes so the two can be told apart.',
  ],
  limitations: [
    'The reactions inside are not shown.',
    'Real organelles do not have these colours; colour is a teaching choice used to tell structures apart.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.3',
      locator: 'Peroxisomes',
      supports: [
        'Peroxisomes are small, round organelles enclosed by single membranes.',
        'They carry out oxidation reactions that break down fatty acids and amino acids and detoxify poisons.',
        'Peroxisomes in liver cells detoxify alcohol.',
        'Hydrogen peroxide produced by these reactions is broken down by peroxisome enzymes into oxygen and water.',
      ],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
