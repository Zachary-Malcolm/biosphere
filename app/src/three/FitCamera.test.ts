import { fitDistance } from './FitCamera';

describe('fitDistance', () => {
  it('is limited by the vertical field of view on wide canvases', () => {
    expect(fitDistance(10, 40, 2, 1)).toBeCloseTo(10 / Math.sin((40 * Math.PI) / 360), 5);
  });

  it('moves the camera further back on tall (portrait) canvases so the sphere still fits horizontally', () => {
    expect(fitDistance(10, 40, 0.5, 1)).toBeGreaterThan(fitDistance(10, 40, 2, 1));
  });

  it('applies the margin multiplicatively', () => {
    expect(fitDistance(10, 40, 1, 1.2)).toBeCloseTo(fitDistance(10, 40, 1, 1) * 1.2, 5);
  });
});
