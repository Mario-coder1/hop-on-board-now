import { describe, expect, it } from 'vitest';
import { currentRideRoute, isCurrentLocation, locationAgeLabel, LIVE_LOCATION_MAX_AGE_MS, isLiveMapRide } from './liveRideMap';

const original = JSON.stringify([[17.1, 48.1], [17.2, 48.2]]);
const changed = JSON.stringify([[18.1, 49.1], [18.2, 49.2], [18.3, 49.3]]);

describe('live ride map', () => {
  it('shows an active ride with recorded location after departure even without an in_progress status', () => {
    expect(isLiveMapRide({ status: 'active', departure_time: '2026-12-17T08:46:00Z' }, { updated_at: '2026-12-17T08:47:35Z' })).toBe(true);
  });
  it('does not present an upcoming ride or a completed ride as ongoing from older GPS', () => {
    expect(isLiveMapRide({ status: 'active', departure_time: '2026-12-17T09:00:00Z' }, { updated_at: '2026-12-17T08:47:35Z' })).toBe(false);
    expect(isLiveMapRide({ status: 'completed', departure_time: '2026-12-17T08:46:00Z' }, { updated_at: '2026-12-17T08:47:35Z' })).toBe(false);
  });
  it('displays the driver-selected current road route instead of the original route', () => {
    expect(currentRideRoute({ route_polyline: original, live_route_polyline: changed })).toEqual(JSON.parse(changed));
  });

  it('uses the original road route until the driver selects a detour', () => {
    expect(currentRideRoute({ route_polyline: original, live_route_polyline: null })).toEqual(JSON.parse(original));
  });

  it('marks a position older than 45 seconds as last known, not current', () => {
    const now = Date.parse('2026-12-14T08:20:00Z');
    const old = { updated_at: new Date(now - LIVE_LOCATION_MAX_AGE_MS - 1).toISOString() };
    const fresh = { updated_at: new Date(now - 15_000).toISOString() };
    expect(isCurrentLocation(old, now)).toBe(false);
    expect(isCurrentLocation(fresh, now)).toBe(true);
    expect(locationAgeLabel(old, now)).toBe('Poloha vodiča: pred 45 s');
  });
});
