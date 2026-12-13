import type { ConceptInput } from '../define';
import animalCell from './animal-cell/animal-cell';
import plasmaMembrane from './animal-cell/plasma-membrane';
import nucleus from './animal-cell/nucleus';
import nuclearPore from './animal-cell/nuclear-pore';
import nucleolus from './animal-cell/nucleolus';
import chromatin from './animal-cell/chromatin';
import roughEr from './animal-cell/rough-er';
import smoothEr from './animal-cell/smooth-er';
import golgi from './animal-cell/golgi';
import mitochondrion from './animal-cell/mitochondrion';
import lysosome from './animal-cell/lysosome';
import peroxisome from './animal-cell/peroxisome';
import vesicle from './animal-cell/vesicle';
import ribosome from './animal-cell/ribosome';
import centrosome from './animal-cell/centrosome';
import microtubule from './animal-cell/microtubule';

/** The animal cell and its 15 structures, in the order the explorer lists them. */
export const ANIMAL_CELL_CONCEPTS: ConceptInput[] = [
  animalCell,
  plasmaMembrane,
  nucleus,
  nuclearPore,
  nucleolus,
  chromatin,
  roughEr,
  smoothEr,
  golgi,
  mitochondrion,
  lysosome,
  peroxisome,
  vesicle,
  ribosome,
  centrosome,
  microtubule,
];

export const CONCEPTS: ConceptInput[] = [...ANIMAL_CELL_CONCEPTS];

const BY_ID = new Map(CONCEPTS.map((c) => [c.id, c]));

export function getConcept(id: string): ConceptInput | undefined {
  return BY_ID.get(id);
}
