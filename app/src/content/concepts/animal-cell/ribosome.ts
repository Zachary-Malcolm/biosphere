import { defineConcept, REVIEWED_ON } from '../../define';

export default defineConcept({
  id: 'ribosome',
  title: 'Ribosomes',
  summary:
    'Two-part machines made of RNA and protein that build proteins, either free in the cytoplasm or attached to membranes.',
  level: 'structure',
  category: 'genetic-information',
  explanation: [
    'Ribosomes are where the cell builds proteins.',
    'Each ribosome has a large and a small subunit, made of ribosomal RNA (rRNA) and many different proteins. Mammalian ribosomes have a 40S small subunit and a 60S large subunit, together called 80S. (The "S" values measure how fast a particle settles in a centrifuge, so they do not simply add up.)',
    'Some ribosomes float freely in the cytoplasm. Others are attached to the cytoplasmic side of the plasma membrane, the endoplasmic reticulum or the outer membrane of the nuclear envelope. The subunits are assembled in the nucleolus and leave the nucleus through the nuclear pores.',
  ],
  keyTerms: [
    {
      term: 'Subunit',
      definition: 'One of the two parts, large and small, that join to make a working ribosome.',
    },
    {
      term: 'Svedberg unit (S)',
      definition: 'A measure of how fast a particle settles when spun in a centrifuge.',
    },
    {
      term: 'Protein synthesis',
      definition: 'Building a protein from amino acids, following instructions carried by RNA.',
    },
  ],
  relatedConceptIds: ['rough-er', 'nucleolus', 'nuclear-pore', 'nucleus', 'mitochondrion'],
  modelStatus: 'illustrative',
  scaleNote:
    'Ribosomes are drawn about four times larger than their real size so you can see them. For comparison, a bacterial ribosome measures about 20–30 nm.',
  assumptions: [
    'Each ribosome is drawn as a single small particle; the two subunits are not shown separately.',
    'Ribosomes are placed both free in the cytoplasm and on the rough ER.',
  ],
  limitations: [
    'The model shows a few thousand ribosomes, a number chosen for performance, not measured. For comparison, a single E. coli bacterium contains roughly 10,000–100,000.',
    'Protein synthesis is not animated here; it will be covered in the DNA lab.',
  ],
  sources: [
    {
      sourceId: 'S-BIO2E-4.3',
      locator: 'Ribosomes; The nucleus',
      supports: [
        'Ribosomes carry out protein synthesis and consist of large and small subunits.',
        'Ribosomes are free in the cytoplasm or attached to the cytoplasmic side of the plasma membrane, the ER or the outer nuclear envelope.',
        'Ribosomal subunits are assembled in the nucleolus and leave through nuclear pores.',
      ],
    },
    {
      sourceId: 'S-BIO2E-15.5',
      locator: 'Ribosomes',
      supports: [
        'Ribosomes are made of rRNAs and many distinct polypeptides.',
        'Mammalian ribosomes have a 40S small subunit and a 60S large subunit, totalling 80S; S values are not additive.',
      ],
    },
    {
      sourceId: 'S-CBBN-machines',
      supports: ['A bacterial (E. coli) ribosome is about 20–30 nm across.'],
    },
    {
      sourceId: 'S-CBBN-ribo-count',
      supports: ['An E. coli cell contains about 10⁴–10⁵ ribosomes, depending on growth rate.'],
    },
  ],
  reviewStatus: 'source_checked',
  lastReviewed: REVIEWED_ON,
});
