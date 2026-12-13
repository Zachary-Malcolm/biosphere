import type { StructureId } from './structures';
import type { Vec3 } from './store';

/** Camera commands the page can issue (toolbar, keyboard, list). Filled in by the scene once loaded. */
export interface CellCameraApi {
  reset(): void;
  frame(id: StructureId, point?: Vec3): void;
  orbit(azimuthDeg: number, polarDeg: number): void;
  dolly(distance: number): void;
}

/** Home view: the art-directed angle from the spike (Golgi stack seen edge-on). */
export const HOME_TARGET: Vec3 = [0.5, -0.5, 0];
export const HOME_POSITION: Vec3 = [17, 9, 22];
/** Radius kept in view at home, whatever the aspect ratio (finding #9). */
export const HOME_FIT_RADIUS = 10.6;
