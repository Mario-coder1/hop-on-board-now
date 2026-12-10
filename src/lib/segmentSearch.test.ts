import { describe, it, expect } from 'vitest';
import { searchSegment } from './segmentSearch';
const ride = { id: 'ride', origin_address: 'Bratislava', destination_address: 'Košice', origin_lat: 48, origin_lng: 17, destination_lat: 48, destination_lng: 19,
  ride_stops: [{ address: 'Nitra', lat: 48, lng: 18, stop_order: 1 }] };
describe('seat segment search', () => {
  it('selects Nitra to Košice on a Bratislava to Košice ride', () => {
    expect(searchSegment(ride, 'Nitra', 'Košice')).toEqual({ pickup: { address: 'Nitra', lat: 48, lng: 18, stop_order: 1 }, dropoff: { address: 'Košice', lat: 48, lng: 19 } });
  });
  it('does not offer travel backwards', () => {
    expect(searchSegment(ride, 'Košice', 'Nitra')).toBeNull();
  });
  it('matches the city in a selected full autocomplete address', () => {
    expect(searchSegment(ride, 'Nitra, Nitriansky kraj, Slovensko', 'Košice, Slovensko')?.pickup.address).toBe('Nitra');
  });
  it('uses the ride destination for a one-sided search', () => {
    expect(searchSegment(ride, 'Nitra', '')?.dropoff.address).toBe('Košice');
  });
});
// Road Bratislava (17,48) → Trnava (17.58,48.37) → Žilina (18.74,49.22), Trnava not entered as a stop.
const roadRide = { id: 'road', origin_address: 'Bratislava', destination_address: 'Žilina', origin_lat: 48, origin_lng: 17,
  destination_lat: 49.22, destination_lng: 18.74, route_polyline: JSON.stringify([[17, 48], [17.58, 48.37], [18.2, 48.9], [18.74, 49.22]]) };
const trnava: [number, number] = [17.58, 48.37];
describe('passed-through city search', () => {
  it('finds a city on the saved road route that is not a stop', () => {
    expect(searchSegment(roadRide, 'Trnava', 'Žilina', { from: trnava })?.pickup).toEqual({ address: 'Trnava', lat: 48.37, lng: 17.58 });
  });
  it('rejects the reversed direction', () => {
    expect(searchSegment(roadRide, 'Žilina', 'Trnava', { to: trnava })).toBeNull();
  });
  it('rejects a city far from the road', () => {
    expect(searchSegment(roadRide, 'Košice', 'Žilina', { from: [21.26, 48.72] })).toBeNull();
  });
  it('without saved road geometry keeps stop-only matching', () => {
    expect(searchSegment({ ...roadRide, route_polyline: null }, 'Trnava', 'Žilina', { from: trnava })).toBeNull();
  });
});
describe('driver rerouted around traffic', () => {
  // Detour via Nitra (18.08,48.31) instead of Trnava.
  const rerouted = { ...roadRide, live_route_polyline: JSON.stringify([[17, 48], [18.08, 48.31], [18.6, 48.9], [18.74, 49.22]]) };
  it('finds a city on the new route', () => {
    expect(searchSegment(rerouted, 'Nitra', 'Žilina', { from: [18.08, 48.31] })).not.toBeNull();
  });
  it('no longer offers a city only on the original route', () => {
    expect(searchSegment(rerouted, 'Trnava', 'Žilina', { from: trnava })).toBeNull();
  });
});
