import { describe, it, expect } from 'vitest';
import { cleanCity, citiesFromRoutes } from './routeMap';
describe('routeMap', () => {
  it('cleans district names', () => {
    expect(cleanCity('okres Prievidza')).toBe('Prievidza');
    expect(cleanCity('Bratislava - Devínska Nová Ves')).toBe('Bratislava');
  });
  it('merges cities and sums rides', () => {
    const c = citiesFromRoutes([
      { from_city: 'Nitra', to_city: 'okres Prievidza', from_lat: 48.3, from_lng: 18.1, to_lat: 48.8, to_lng: 18.6, rides: 5 },
      { from_city: 'okres Prievidza', to_city: 'Nitra', from_lat: 48.8, from_lng: 18.6, to_lat: 48.3, to_lng: 18.1, rides: 4 },
    ]);
    expect(c).toHaveLength(2);
    expect(c.find((x) => x.name === 'Prievidza')?.rides).toBe(9);
  });
});
