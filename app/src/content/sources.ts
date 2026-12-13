import type { SourceRecord } from './schema';

/**
 * Source registry. Mirrors docs/research/SOURCE_LIBRARY.md: every ID here must appear there
 * (checked by `npm run validate:content`). Add a source to the library first, then here.
 * Licence note: OpenStax Biology 2e is CC BY-NC-SA 4.0. Cite facts only; never copy its text or images.
 */

const ACCESSED = '2026-12-13';
const BIO2E = {
  container: 'Biology 2e',
  authors: 'Mary Ann Clark, Matthew Douglas, Jung Choi',
  publisher: 'OpenStax, Houston, Texas (2018)',
  licence: 'CC BY-NC-SA 4.0 (cite facts only)',
  accessedAt: ACCESSED,
  status: 'verified' as const,
};
const bio2e = (id: string, title: string, slug: string): SourceRecord => ({
  id,
  title,
  url: `https://openstax.org/books/biology-2e/pages/${slug}`,
  ...BIO2E,
});

const MICRO = {
  container: 'Microbiology',
  publisher: 'OpenStax',
  licence: 'Unconfirmed; treat as CC BY-NC-SA (cite facts only)',
  accessedAt: ACCESSED,
  status: 'verified' as const,
};

const CBBN = {
  container: 'Cell Biology by the Numbers',
  authors: 'Ron Milo, Rob Phillips',
  publisher: 'Garland Science (online edition: book.bionumbers.org)',
  accessedAt: ACCESSED,
  status: 'verified' as const,
};
const cbbn = (id: string, title: string, slug: string): SourceRecord => ({
  id,
  title,
  url: `https://book.bionumbers.org/${slug}/`,
  ...CBBN,
});

export const SOURCES: SourceRecord[] = [
  bio2e('S-BIO2E-4.2', '4.2 Prokaryotic Cells', '4-2-prokaryotic-cells'),
  bio2e('S-BIO2E-4.3', '4.3 Eukaryotic Cells', '4-3-eukaryotic-cells'),
  bio2e(
    'S-BIO2E-4.4',
    '4.4 The Endomembrane System and Proteins',
    '4-4-the-endomembrane-system-and-proteins',
  ),
  bio2e('S-BIO2E-4.5', '4.5 The Cytoskeleton', '4-5-the-cytoskeleton'),
  bio2e('S-BIO2E-5.1', '5.1 Components and Structure', '5-1-components-and-structure'),
  bio2e('S-BIO2E-5.2', '5.2 Passive Transport', '5-2-passive-transport'),
  bio2e('S-BIO2E-5.3', '5.3 Active Transport', '5-3-active-transport'),
  bio2e('S-BIO2E-7.2', '7.2 Glycolysis', '7-2-glycolysis'),
  bio2e(
    'S-BIO2E-7.3',
    '7.3 Oxidation of Pyruvate and the Citric Acid Cycle',
    '7-3-oxidation-of-pyruvate-and-the-citric-acid-cycle',
  ),
  bio2e('S-BIO2E-7.4', '7.4 Oxidative Phosphorylation', '7-4-oxidative-phosphorylation'),
  bio2e('S-BIO2E-14.6', '14.6 DNA Repair', '14-6-dna-repair'),
  bio2e('S-BIO2E-15.1', '15.1 The Genetic Code', '15-1-the-genetic-code'),
  bio2e('S-BIO2E-15.2', '15.2 Prokaryotic Transcription', '15-2-prokaryotic-transcription'),
  bio2e('S-BIO2E-15.5', '15.5 Ribosomes and Protein Synthesis', '15-5-ribosomes-and-protein-synthesis'),
  bio2e('S-BIO2E-23.2', '23.2 Characteristics of Protists', '23-2-characteristics-of-protists'),
  {
    id: 'S-MICRO-3.3',
    title: '3.3 Unique Characteristics of Prokaryotic Cells',
    url: 'https://openstax.org/books/microbiology/pages/3-3-unique-characteristics-of-prokaryotic-cells',
    ...MICRO,
  },
  {
    id: 'S-MICRO-3.4',
    title: '3.4 Unique Characteristics of Eukaryotic Cells',
    url: 'https://openstax.org/books/microbiology/pages/3-4-unique-characteristics-of-eukaryotic-cells',
    ...MICRO,
  },
  {
    id: 'S-MICRO-9.1',
    title: '9.1 How Microbes Grow',
    url: 'https://openstax.org/books/microbiology/pages/9-1-how-microbes-grow',
    ...MICRO,
  },
  cbbn(
    'S-CBBN-ecoli',
    'How big is an E. coli cell and what is its mass?',
    'how-big-is-an-e-coli-cell-and-what-is-its-mass',
  ),
  cbbn('S-CBBN-human', 'How big is a human cell?', 'how-big-is-a-human-cell'),
  cbbn('S-CBBN-nuclei', 'How big are nuclei?', 'how-big-are-nuclei'),
  cbbn('S-CBBN-mito', 'How big are mitochondria?', 'how-big-are-mitochondria'),
  cbbn(
    'S-CBBN-machines',
    'How big are the molecular machines of the central dogma?',
    'how-big-are-the-molecular-machines-of-the-central-dogma',
  ),
  cbbn('S-CBBN-ribo-count', 'How many ribosomes are in a cell?', 'how-many-ribosomes-are-in-a-cell'),
  cbbn(
    'S-CBBN-rates',
    'What is faster, transcription or translation?',
    'what-is-faster-transcription-or-translation',
  ),
  cbbn(
    'S-CBBN-motors',
    'What is the frequency of rotary molecular motors?',
    'what-is-the-frequency-of-rotary-molecular-motors',
  ),
  {
    id: 'S-NCBI-GC',
    title: 'The Genetic Codes',
    publisher: 'NCBI Taxonomy, National Library of Medicine',
    url: 'https://www.ncbi.nlm.nih.gov/Taxonomy/Utils/wprintgc.cgi?chapter=tgencodes',
    accessedAt: ACCESSED,
    licence: 'US Government work',
    status: 'verified',
  },
  // Blocked: NCBI Bookshelf returned a CAPTCHA to automated fetching; a human must confirm.
  {
    id: 'S-MBOC4',
    title: 'Molecular Biology of the Cell, 4th edition',
    authors: 'Alberts et al.',
    publisher: 'Garland Science (2002), via NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK21054/',
    accessedAt: ACCESSED,
    status: 'blocked',
  },
  {
    id: 'S-BERG5',
    title: 'Biochemistry, 5th edition',
    authors: 'Berg, Tymoczko, Stryer',
    publisher: 'W. H. Freeman (2002), via NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK21154/',
    accessedAt: ACCESSED,
    status: 'blocked',
  },
  {
    id: 'S-LODISH4',
    title: 'Molecular Cell Biology, 4th edition',
    authors: 'Lodish et al.',
    publisher: 'W. H. Freeman (2000), via NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK21475/',
    accessedAt: ACCESSED,
    status: 'blocked',
  },
  {
    id: 'S-COOPER2',
    title: 'The Cell: A Molecular Approach, 2nd edition',
    authors: 'Geoffrey M. Cooper',
    publisher: 'Sinauer Associates (2000), via NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK9839/',
    accessedAt: ACCESSED,
    status: 'blocked',
  },
  // Candidates: found by search, not yet read in full.
  {
    id: 'C-BERG8-ATP',
    title: 'Biochemistry, 8th edition, section 18.7',
    authors: 'Berg et al.',
    publisher: 'W. H. Freeman / Macmillan',
    url: 'https://digfir-published.macmillanusa.com/berg8e/berg8e_ch18_7.html',
    accessedAt: ACCESSED,
    status: 'candidate',
  },
  {
    id: 'C-ECAMPUS-OXPHOS',
    title: 'The Overall Efficiency of Oxidative Phosphorylation',
    container: 'BIOC2580 (eCampusOntario open textbook)',
    publisher: 'eCampusOntario Pressbooks',
    url: 'https://ecampusontario.pressbooks.pub/bioc2580/chapter/the-overall-efficiency-of-oxidative-phosphorylation/',
    accessedAt: ACCESSED,
    status: 'candidate',
  },
  {
    id: 'C-CV-2024',
    title: 'Contractile vacuoles: a rapidly expanding (and occasionally diminishing?) understanding',
    publisher: 'European Journal of Protistology (2024)',
    url: 'https://scholarworks.uark.edu/biscpub/109',
    accessedAt: ACCESSED,
    status: 'candidate',
  },
  {
    id: 'C-DOCAMPO-CVC',
    title: 'Acidocalcisomes and the contractile vacuole complex (review)',
    authors: 'Docampo et al.',
    publisher: 'PubMed Central',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3818246/',
    accessedAt: ACCESSED,
    status: 'candidate',
  },
  {
    id: 'C-SCHAEFFER-1920',
    title: 'Ameboid Movement',
    authors: 'Asa Arthur Schaeffer',
    publisher: 'Project Gutenberg #55432 (originally 1920)',
    url: 'https://www.gutenberg.org/ebooks/55432',
    accessedAt: ACCESSED,
    status: 'candidate',
    note: 'Historical only; not a source for current mechanisms.',
  },
];
