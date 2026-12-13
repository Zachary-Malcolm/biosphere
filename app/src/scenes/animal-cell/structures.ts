import type { Concept } from '../../content/types';

/** The 15 structures the 3D cell can show. IDs equal concept IDs in the content store. */
export const STRUCTURE_IDS = [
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
] as const;

export type StructureId = (typeof STRUCTURE_IDS)[number];

export function isStructureId(id: string | null | undefined): id is StructureId {
  return !!id && (STRUCTURE_IDS as readonly string[]).includes(id);
}

/**
 * Invented teaching palette, grouped by function (matches the --sci-* tokens). Real organelles are
 * not these colours; every structure is also named in the list, label and panel (never colour alone).
 */
export const PALETTE: Record<StructureId, string> = {
  'plasma-membrane': '#8fd3ff',
  nucleus: '#b48cff',
  'nuclear-pore': '#e7d8ff',
  nucleolus: '#6d3fd6',
  chromatin: '#d9a8ff',
  'rough-er': '#4fb3ff',
  'smooth-er': '#5fe0d0',
  golgi: '#ffb347',
  mitochondrion: '#ff7a59',
  lysosome: '#ff5fa2',
  peroxisome: '#9be15d',
  vesicle: '#ffd966',
  ribosome: '#b9c6de',
  centrosome: '#ffffff',
  microtubule: '#7fa8ff',
};

export const CATEGORY_LABEL: Record<Concept['category'], string> = {
  cell: 'Cell',
  boundary: 'Boundary',
  'genetic-information': 'Genetic information',
  'membrane-system': 'Membrane system',
  energy: 'Energy',
  metabolism: 'Metabolism',
  'support-transport': 'Support & transport',
};
