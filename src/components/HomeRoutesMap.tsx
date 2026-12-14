import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import Map from '@/components/Map';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { citiesFromRoutes, cleanCity, type PublicRoute } from '@/lib/routeMap';

export default function HomeRoutesMap() {
  const { data: routes = [], isLoading, isError } = useQuery({
    queryKey: ['public-route-map'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('public_route_map' as never);
      if (error) throw error;
      return (data ?? []) as unknown as PublicRoute[];
    },
    staleTime: 5 * 60_000,
  });

  if (isError || (!isLoading && routes.length === 0)) return null;

  const cities = citiesFromRoutes(routes);
  const total = routes.reduce((s, r) => s + r.rides, 0);
  const markers = cities.filter((c) => c.lng > 16.8 && c.lng < 22.6 && c.lat > 47.7 && c.lat < 49.7).map((c) => ({
    id: c.name, lat: c.lat, lng: c.lng, type: 'origin' as const,
    popup: `${c.name} · ${c.rides} ${c.rides === 1 ? 'jazda' : c.rides < 5 ? 'jazdy' : 'jázd'}`,
  }));

  return (
    <section className="my-10" aria-labelledby="home-routes-map-title">
      <div className="mb-4">
        <h2 id="home-routes-map-title" className="font-display text-2xl font-bold">Kde TakeMe jazdí</h2>
        <p className="text-muted-foreground text-sm mt-1">
          {isLoading ? 'Načítavam trasy…' : `Práve ponúkaných ${total} jázd v ${cities.length} mestách. Pozri, či jazdíme aj u teba.`}
        </p>
      </div>
      <div className="rounded-2xl overflow-hidden border border-border h-72 sm:h-80">
        <Map center={[19.5, 48.7]} zoom={6} markers={markers} className="h-full w-full" preferStatic interactive={false} />
      </div>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Trasy s jazdami">
        {routes.slice(0, 8).map((r) => (
          <li key={`${r.from_city}-${r.to_city}`} className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-sm">
            <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden />
            {cleanCity(r.from_city)} <ArrowRight className="h-3 w-3" aria-hidden /> {cleanCity(r.to_city)}
            <span className="text-muted-foreground">({r.rides})</span>
          </li>
        ))}
      </ul>
      <Button asChild className="mt-4"><Link to="/search">Nájsť jazdu na mojej trase</Link></Button>
    </section>
  );
}
