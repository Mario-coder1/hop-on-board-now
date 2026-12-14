export type PublicRoute = {
  from_city: string | null;
  to_city: string | null;
  from_lat: number; from_lng: number; to_lat: number; to_lng: number;
  rides: number;
};

/** "okres Prievidza" -> "Prievidza", "Bratislava - Devínska Nová Ves" -> "Bratislava" */
export function cleanCity(name: string | null | undefined): string {
  if (!name) return '';
  return name.replace(/^okres\s+/i, '').split(' - ')[0].trim();
}

export type CityPoint = { name: string; lat: number; lng: number; rides: number };

/** Merge route endpoints into one point per city, summing ride counts. */
export function citiesFromRoutes(routes: PublicRoute[]): CityPoint[] {
  const map = new Map<string, CityPoint>();
  const add = (n: string, lat: number, lng: number, rides: number) => {
    if (!n || !Number.isFinite(lat) || !Number.isFinite(lng)) return;
    const c = map.get(n);
    if (c) c.rides += rides; else map.set(n, { name: n, lat, lng, rides });
  };
  for (const r of routes) {
    add(cleanCity(r.from_city), Number(r.from_lat), Number(r.from_lng), r.rides);
    add(cleanCity(r.to_city), Number(r.to_lat), Number(r.to_lng), r.rides);
  }
  return [...map.values()].sort((a, b) => b.rides - a.rides);
}
