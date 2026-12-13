import { create } from 'zustand';
import type { StructureId } from './structures';

export type Vec3 = [number, number, number];

export interface CellSelection {
  conceptId: StructureId;
  /** The clicked instance (spike finding #8): the camera frames and labels this point. Absent when chosen from the list. */
  instance?: { point: Vec3 };
}

interface AnimalCellState {
  selection: CellSelection | null;
  hovered: StructureId | null;
  cutaway: boolean;
  trueScale: boolean;
  select(conceptId: StructureId, point?: Vec3): void;
  clear(): void;
  hover(id: StructureId | null): void;
  setCutaway(on: boolean): void;
  setTrueScale(on: boolean): void;
}

/** View state for the animal cell explorer. Not persisted: every visit starts from the overview. */
export const useAnimalCell = create<AnimalCellState>((set, get) => ({
  selection: null,
  hovered: null,
  cutaway: true,
  trueScale: false,
  select: (conceptId, point) => set({ selection: { conceptId, ...(point ? { instance: { point } } : {}) } }),
  clear: () => {
    if (get().selection) set({ selection: null });
  },
  hover: (id) => {
    if (get().hovered !== id) set({ hovered: id });
  },
  setCutaway: (cutaway) => set({ cutaway }),
  setTrueScale: (trueScale) => set({ trueScale }),
}));

export const INITIAL_ANIMAL_CELL = {
  selection: null,
  hovered: null,
  cutaway: true,
  trueScale: false,
} as const;
