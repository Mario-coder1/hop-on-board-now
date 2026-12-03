import type { LngLat } from './routeProximity';

const TOKEN = 'pk.eyJ1IjoibWFyaWtveGQiLCJhIjoiY21qYjVkajVyMGRhaTNlc2QzbnpqY3p0eiJ9.P4mbLpcwyogmes1wzFsl8g';
const cache = new Map<string, Promise<LngLat | null>>();

/** Resolve a typed city name to coordinates (cached); null when not found. */
export function geocodeCity(query: string): Promise<LngLat | null> {
  const key = query.split(',')[0].trim().toLocaleLowerCase();
  if (!key) return Promise.resolve(null);
  if (!cache.has(key)) {
    cache.set(key, fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(key)}.json?types=place,locality&country=sk,cz,pl,hu,at&language=sk&limit=1&access_token=${TOKEN}`)
      .then(r => r.ok ? r.json() : null)
      .then(d => (d?.features?.[0]?.center as LngLat | undefined) ?? null)
      .catch(() => { cache.delete(key); return null; }));
  }
  return cache.get(key)!;
}
