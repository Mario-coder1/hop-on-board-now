import { closestPointOnRoute, distanceToPolylineM, parseRoutePolyline, type LngLat } from './routeProximity';

export type SearchStop = { address: string; lat: number; lng: number; stop_order: number };
export type SegmentSearchRide = {
  id: string; origin_address: string; destination_address: string;
  origin_lat: number; origin_lng: number; destination_lat: number; destination_lng: number;
  ride_stops?: SearchStop[];
  route_polyline?: string | null;
  /** Driver-chosen path (e.g. around traffic); search prefers it over the original. */
  live_route_polyline?: string | null;
  max_detour_km?: number | null;
};
type Point = { address: string; lat: number; lng: number };
/** Typed city names resolved to coordinates; missing when the lookup failed. */
export type SearchGeo = { from?: LngLat | null; to?: LngLat | null };

/** Same distance rule as the booking form in RideDetail. */
export const searchThresholdM = (ride: SegmentSearchRide) => Math.max(Number(ride.max_detour_km) || 0, 15) * 1000;

export function searchSegment(ride: SegmentSearchRide, from: string, to: string, geo: SearchGeo = {}) {
  const points: Point[] = [
    { address: ride.origin_address, lat: ride.origin_lat, lng: ride.origin_lng },
    ...(ride.ride_stops ?? []).slice().sort((a, b) => a.stop_order - b.stop_order),
    { address: ride.destination_address, lat: ride.destination_lat, lng: ride.destination_lng },
  ];
  const match = (address: string, query: string) => address.toLocaleLowerCase().includes(query.split(',')[0].trim().toLocaleLowerCase());
  const start = from.trim() ? points.findIndex(p => match(p.address, from)) : 0;
  const end = to.trim() ? points.findIndex((p, i) => i > (start < 0 ? -1 : start) && match(p.address, to)) : points.length - 1;
  if (start >= 0 && end > start) return { pickup: points[start], dropoff: points[end] };

  // A city the driver only passes through: use the saved road route. Without
  // saved geometry we keep the stop-only match rather than guessing.
  const route = parseRoutePolyline(ride.live_route_polyline ?? null) ?? parseRoutePolyline(ride.route_polyline ?? null);
  if (!route) return null;
  const limit = searchThresholdM(ride);
  const onRoute = (p: LngLat | null | undefined, query: string): Point | null =>
    p && distanceToPolylineM(p, route) <= limit ? { address: query.trim(), lng: p[0], lat: p[1] } : null;
  const pickup = start >= 0 ? points[start] : onRoute(geo.from, from);
  const dropoff = end >= 0 && end > start ? points[end] : onRoute(geo.to, to);
  if (!pickup || !dropoff) return null;
  const at = (p: Point) => closestPointOnRoute([p.lng, p.lat], route).index;
  return at(pickup) < at(dropoff) ? { pickup, dropoff } : null;
}
