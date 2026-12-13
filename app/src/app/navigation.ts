export type SectionStatus = 'available' | 'preview' | 'in-development';

export interface NavItem {
  to: string;
  label: string;
  /** Section heading shown in the rail. */
  section:
    | 'Explore'
    | 'Cell Atlas'
    | 'Organism Lab'
    | 'Process Library'
    | 'Experiment Studio'
    | 'Knowledge Atlas'
    | 'About';
  status: SectionStatus;
  /** One honest sentence about what lives here (used on cards and placeholder pages). */
  summary: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    to: '/',
    label: 'Home',
    section: 'Explore',
    status: 'available',
    summary: 'Start here and choose what to explore.',
  },
  {
    to: '/cells/animal',
    label: 'Animal cell',
    section: 'Cell Atlas',
    status: 'preview',
    summary: 'A 3D eukaryotic animal cell you can rotate, cut open and explore part by part.',
  },
  {
    to: '/cells/bacterial',
    label: 'Bacterial cell',
    section: 'Cell Atlas',
    status: 'in-development',
    summary:
      'A 3D bacterial cell with its envelope, nucleoid and appendages, compared side by side with an animal cell.',
  },
  {
    to: '/organisms/amoeba',
    label: 'Amoeba',
    section: 'Organism Lab',
    status: 'in-development',
    summary: 'A simplified model of how an amoeba crawls, engulfs food and controls its water balance.',
  },
  {
    to: '/processes',
    label: 'Processes',
    section: 'Process Library',
    status: 'in-development',
    summary:
      'Step-through journeys for cellular respiration and the flow of information from DNA to protein.',
  },
  {
    to: '/studio',
    label: 'Experiment Studio',
    section: 'Experiment Studio',
    status: 'in-development',
    summary: 'Change a model’s parameters, compare runs side by side and export what you observed.',
  },
  {
    to: '/atlas',
    label: 'Knowledge Atlas',
    section: 'Knowledge Atlas',
    status: 'in-development',
    summary: 'Search every concept and follow the links between structures, processes and organisms.',
  },
  {
    to: '/about-models',
    label: 'About the models',
    section: 'About',
    status: 'available',
    summary: 'What our simulations represent, what they leave out, and where the science comes from.',
  },
];

export const STATUS_LABEL: Record<SectionStatus, string> = {
  available: 'Available',
  preview: 'Preview',
  'in-development': 'In development',
};

export function navItem(to: string): NavItem {
  const item = NAV_ITEMS.find((n) => n.to === to);
  if (!item) throw new Error(`Unknown nav item: ${to}`);
  return item;
}
