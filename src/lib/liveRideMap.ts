import { parseDbTimestamp } from '@/lib/datetime';
import { parseRoutePolyline, type LngLat } from '@/lib/routeProximity';
import type { LiveDriverLocation } from '@/hooks/useLiveRideLocations';

export const LIVE_LOCATION_MAX_AGE_MS = 45_000;

export function currentRideRoute(ride: { live_route_polyline?: string | null; route_polyline?: string | null }): LngLat[] | null {
  return parseRoutePolyline(ride.live_route_polyline) ?? parseRoutePolyline(ride.route_polyline);
}

export function locationAgeMs(location: Pick<LiveDriverLocation, 'updated_at'> | null | undefined, nowMs: number): number | null {
  const timestamp = location ? parseDbTimestamp(location.updated_at) : null;
  if (!timestamp) return null;
  return Math.max(0, nowMs - timestamp.getTime());
}

export function isCurrentLocation(location: Pick<LiveDriverLocation, 'updated_at'> | null | undefined, nowMs: number): boolean {
  const age = locationAgeMs(location, nowMs);
  return age !== null && age <= LIVE_LOCATION_MAX_AGE_MS;
}

export function locationAgeLabel(location: Pick<LiveDriverLocation, 'updated_at'> | null | undefined, nowMs: number): string {
  const age = locationAgeMs(location, nowMs);
  if (age === null) return 'Poloha vodiča zatiaľ nie je dostupná';
  const seconds = Math.floor(age / 1000);
  if (seconds < 5) return 'Poloha vodiča: práve teraz';
  if (seconds < 60) return `Poloha vodiča: pred ${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `Posledná poloha vodiča: pred ${minutes} min`;
  return `Posledná poloha vodiča: pred ${Math.floor(minutes / 60)} h`;
}
