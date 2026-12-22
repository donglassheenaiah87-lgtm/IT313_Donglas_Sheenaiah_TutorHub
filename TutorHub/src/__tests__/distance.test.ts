import { distanceM } from '@/utils/distance';

describe('distanceM', () => {
  it('returns 0 meters for identical coordinates', () => {
    expect(distanceM(8.4542, 124.6319, 8.4542, 124.6319)).toBeCloseTo(0, 5);
  });

  it('calculates a short distance within 200 meters accurately', () => {
    // Roughly 100 meters north at latitude ~8.45 degrees
    const meters = distanceM(8.4542, 124.6319, 8.4551, 124.6319);
    expect(meters).toBeGreaterThan(95);
    expect(meters).toBeLessThan(105);
  });

  it('calculates a distance beyond 200 meters accurately', () => {
    // Roughly 500 meters north
    const meters = distanceM(8.4542, 124.6319, 8.4587, 124.6319);
    expect(meters).toBeGreaterThan(480);
    expect(meters).toBeLessThan(520);
  });
});
