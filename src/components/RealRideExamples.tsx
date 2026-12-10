import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DriverSpokenLanguages from '@/components/DriverSpokenLanguages';
import RouteChangeHistory from '@/components/RouteChangeHistory';
import { supabase } from '@/integrations/supabase/client';
import { useRidesRealtime } from '@/hooks/useRidesRealtime';
import { DISCOVERABLE_RIDE_STATUSES, filterJoinableRides, joinableRidesFilter } from '@/lib/rideDiscovery';
import { formatDbDate } from '@/lib/datetime';
import { sk } from 'date-fns/locale';
import { useAuth } from '@/contexts/AuthContext';

// Public route-only examples verified against published rides on 2026-12-01.
// No driver identity, precise pickup address or seat availability is exposed.
const publishedExamples = [
  { from: 'Nitra', to: 'Prievidza', fare: 5, path: '/jazdy/nitra-prievidza' },
  { from: 'Piešťany', to: 'Bratislava', fare: 4, path: '/jazdy/piestany-bratislava' },
  { from: 'Košice', to: 'Malé Slemence', fare: 25, path: '/search' },
];

type ExampleRide = {
  id: string;
  origin_address: string;
  destination_address: string;
  departure_time: string;
  price_per_seat: number;
  live_route_polyline?: string | null;
  route_change_history?: unknown;
  driver: { full_name: string | null; spoken_languages: string[] | null } | null;
};

export default function RealRideExamples() {
  const { user } = useAuth();
  const [rides, setRides] = useState<ExampleRide[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const mounted = useRef(false);
  const request = useRef(0);

  const load = useCallback(async () => {
    if (!user) return;
    const current = ++request.current;
    try {
      const { data, error } = await supabase.from('rides').select(`
        id, origin_address, destination_address, departure_time, price_per_seat, live_route_polyline, route_change_history,
        driver:public_profiles!rides_driver_id_fkey(full_name, spoken_languages)
      `).in('status', DISCOVERABLE_RIDE_STATUSES).or(joinableRidesFilter())
        .neq('category', 'airport').gt('available_seats', 0)
        .order('departure_time', { ascending: true }).limit(30);
      if (error) throw error;
      const available = await filterJoinableRides((data ?? []) as unknown as ExampleRide[]);
      if (!mounted.current || current !== request.current) return;
      setRides(available.slice(0, 3));
      setFailed(false);
    } catch {
      if (!mounted.current || current !== request.current) return;
      setFailed(true);
      setRides([]);
    } finally {
      if (mounted.current && current === request.current) setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    mounted.current = true;
    if (!user) {
      setRides([]);
      setFailed(false);
      setLoading(false);
      return () => { mounted.current = false; request.current++; };
    }
    setLoading(true);
    void load();
    // Recheck departures even when no ride row changes.
    const timer = window.setInterval(() => void load(), 60_000);
    return () => { mounted.current = false; window.clearInterval(timer); };
  }, [load, user]);
  useRidesRealtime(() => void load(), 'real-ride-examples');

  return (
    <section aria-label="Reálne jazdy na TakeMe" className="py-8 sm:py-12 border-t border-border">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="font-display text-2xl font-bold">{user ? 'Kam sa môžeš zviezť?' : 'Príklady reálnych jázd'}</h2>
        <Button asChild variant="outline" size="sm">
          <Link to="/search"><Search className="h-4 w-4 mr-2" /> Všetky jazdy</Link>
        </Button>
      </div>
      {!user ? (
        <>
          <p className="text-sm text-muted-foreground mb-4">Zverejnené trasy a ceny overené 1. 12. 2026. Aktuálny termín a voľné miesta si pozri po prihlásení.</p>
          <div className="grid md:grid-cols-3 gap-4">
            {publishedExamples.map(example => (
              <article key={example.path} className="flex flex-col rounded-lg border border-border bg-card p-4 min-w-0">
                <h3 className="text-base font-semibold break-words">{example.from}<span className="block my-1 text-muted-foreground">↓</span>{example.to}</h3>
                <p className="mt-4 text-xl font-bold">{example.fare.toLocaleString('sk-SK', { style: 'currency', currency: 'EUR' })}</p>
                <p className="mt-1 text-xs text-muted-foreground">Cena vodičovi za miesto na celej trase v zverejnenej jazde. Poplatok TakeMe osobitne.</p>
                <Button asChild className="mt-4 w-full">
                  <Link to={`/auth?next=${encodeURIComponent(example.path)}`}>Nájsť podobnú jazdu <ArrowRight className="ml-2 h-4 w-4 shrink-0" /></Link>
                </Button>
              </article>
            ))}
          </div>
        </>
      ) : loading ? (
        <div role="status" className="py-8 text-muted-foreground">Načítavam aktuálne jazdy…</div>
      ) : failed ? (
        <div className="py-6 space-y-3">
          <p className="text-muted-foreground">Jazdy sa nepodarilo načítať.</p>
          <Button variant="outline" onClick={() => { setLoading(true); void load(); }}>Skúsiť znova</Button>
        </div>
      ) : rides.length === 0 ? (
        <div className="py-6 space-y-3">
          <p className="text-muted-foreground">Momentálne tu nie sú dostupné jazdy. Akú trasu hľadáš?</p>
          <Button asChild><Link to="/auth?next=%2Fhladam-odvoz">Hľadám odvoz <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          {rides.map(ride => (
            <article key={ride.id} className="flex flex-col rounded-lg border border-border bg-card p-4 min-w-0">
              <p className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                <Clock className="h-4 w-4 shrink-0" />
                {formatDbDate(ride.departure_time, 'd. MMM · HH:mm', { locale: sk })}
              </p>
              <h3 className="flex items-start gap-2 text-base font-semibold">
                <MapPin className="h-4 w-4 shrink-0 mt-1 text-primary" />
                <span className="min-w-0 break-words">{ride.origin_address}<span className="block text-muted-foreground my-1">↓</span>{ride.destination_address}</span>
              </h3>
              <div className="mt-4 text-sm">
                <span className="text-xl font-bold">{Number(ride.price_per_seat).toLocaleString('sk-SK', { style: 'currency', currency: 'EUR' })}</span>
                <p className="text-xs text-muted-foreground mt-1">Vodičovi za miesto na celej trase · poplatok TakeMe osobitne</p>
              </div>
              <p className="mt-3 text-sm break-words">{ride.driver?.full_name || 'Vodič'}</p>
              <DriverSpokenLanguages languages={ride.driver?.spoken_languages} />
              <RouteChangeHistory history={ride.route_change_history} liveRoute={ride.live_route_polyline} />
              <div className="mt-auto pt-4">
                <Button asChild className="w-full">
                  <Link to={`/ride/${ride.id}`}>Pozrieť jazdu <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}