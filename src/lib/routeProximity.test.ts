import { describe, expect, it } from 'vitest';
import { isPointNearRoute, parseRoutePolyline, type LngLat } from './routeProximity';

const lachen: LngLat = [8.851077, 47.193207];
const prasice: LngLat = [18.10723, 48.64315];
const bratislava: LngLat = [17.1077, 48.1486];

describe('booking route proximity', () => {
  it('measures a city against the road segments, not just distant vertices', () => {
    const road: LngLat[] = [[19.05, 48.735], [19.25, 48.735]];
    expect(isPointNearRoute([19.15, 48.736], road, null, null, 1_000, true)).toBe(true);
  });

  it('does not treat damaged road coordinates as an out-of-range city', () => {
    const road = parseRoutePolyline('[[17.1,48.1],[null,48.5]]');
    expect(road).toBeNull();
    expect(isPointNearRoute(bratislava, road, lachen, prasice, 15_000, true)).toBe(true);
  });

  it('preserves the chosen winding road instead of its endpoint straight line', () => {
    const road: LngLat[] = [lachen, bratislava, prasice];
    expect(parseRoutePolyline(JSON.stringify(road))).toEqual(road);
    expect(isPointNearRoute(bratislava, road, lachen, prasice, 1_000, true)).toBe(true);
    expect(isPointNearRoute(bratislava, null, lachen, prasice, 1_000)).toBe(false);
  });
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
