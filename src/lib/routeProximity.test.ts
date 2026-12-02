import { describe, expect, it } from 'vitest';
import { isPointNearRoute, type LngLat } from './routeProximity';

const lachen: LngLat = [8.851077, 47.193207];
const prasice: LngLat = [18.10723, 48.64315];
const bratislava: LngLat = [17.1077, 48.1486];

describe('booking route proximity', () => {
  it('accepts Bratislava when the saved route passes through it', () => {
    const savedRoute: LngLat[] = [lachen, bratislava, prasice];
    expect(isPointNearRoute(bratislava, savedRoute, lachen, prasice, 15_000, true)).toBe(true);
  });

  it('does not reject Bratislava when the Lachen–Prašice road route is missing', () => {
    expect(isPointNearRoute(bratislava, null, lachen, prasice, 15_000, true)).toBe(true);
  });

  it('still rejects a point far from a saved road route', () => {
    const savedRoute: LngLat[] = [lachen, [16.0, 47.4], prasice];
    expect(isPointNearRoute(bratislava, savedRoute, lachen, prasice, 1_000, true)).toBe(false);
  });

  it('keeps the straight-line fallback for discovery by default', () => {
    expect(isPointNearRoute(bratislava, null, lachen, prasice, 15_000)).toBe(false);
  });
});
