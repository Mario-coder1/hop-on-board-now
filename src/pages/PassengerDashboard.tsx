import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Users, Star, ArrowRight, Radio, KeyRound, ChevronRight, QrCode, X, Clock3, Route as RouteIcon } from 'lucide-react';
import PinQrDialog from '@/components/PinQrDialog';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Navigation from '@/components/Navigation';
import Map from '@/components/Map';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { sk } from 'date-fns/locale';
import { formatDbDate } from '@/lib/datetime';
import { useGasStations } from '@/hooks/useGasStations';
import { useRidesRealtime } from '@/hooks/useRidesRealtime';
import { useSearchSegmentSeats } from '@/hooks/useSearchSegmentSeats';
import LocationSearchInput from '@/components/LocationSearchInput';
import DriverSpokenLanguages from '@/components/DriverSpokenLanguages';
import RouteChangeHistory from '@/components/RouteChangeHistory';
import { useSearchMetrics } from '@/hooks/useSearchMetrics';
import { DISCOVERABLE_RIDE_STATUSES, joinableRidesFilter, filterJoinableRides } from '@/lib/rideDiscovery';
import { useLiveRideLocations } from '@/hooks/useLiveRideLocations';
import { useLiveMapRides } from '@/hooks/useLiveMapRides';
import { currentRideRoute, isCurrentLocation, locationAgeLabel, isLiveMapRide, isRideNearViewer } from '@/lib/liveRideMap';
import { useViewerLocation } from '@/hooks/useViewerLocation';

interface ActiveRequest {
  id: string;
  seats_count?: number;
  ride_id: string;
  status: string;
  pin_code: string | null;
  pin_used: boolean;
  pin_verified_at: string | null;
  ride: { origin_address: string; destination_address: string } | null;
}

interface Ride {
  id: string;
  driver_id: string;
  origin_address: string;
  destination_address: string;
  departure_time: string;
  available_seats: number;
  full_route_seats?: number | null;
  live_route_polyline?: string | null;
  route_polyline?: string | null;
  route_change_history?: unknown;
  ride_stops?: { address: string; lat: number; lng: number; stop_order: number }[];
  price_per_seat: number;
  status: string;
  origin_lat: number;
  origin_lng: number;
  destination_lat: number;
  destination_lng: number;
  driver: {
    full_name: string;
    rating: number;
    avatar_url: string | null;
    car_model: string | null;
    car_color: string | null;
    spoken_languages: string[] | null;
  };
}

const PassengerDashboard: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [rides, setRides] = useState<Ride[]>([]);
  const [searchFrom, setSearchFrom] = useState('');
  const [searchTo, setSearchTo] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchReady, setSearchReady] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [selectedMapRideId, setSelectedMapRideId] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(Date.now());

  const [activeRequest, setActiveRequest] = useState<ActiveRequest | null>(null);
  const { data: liveMapCandidates = [], isPending: liveMapLoading, isError: liveMapError, refetch: refetchLiveMap } = useLiveMapRides<Ride>();

  useEffect(() => { fetchRides(); }, []);
  useRidesRealtime(() => { fetchRides(); void refetchLiveMap(); }, 'passenger-dash-rides');


  useEffect(() => {
    if (!profile) return;
    fetchActiveRequest();
    const channel = supabase
      .channel('passenger-active-req')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ride_requests', filter: `passenger_id=eq.${profile.id}` }, () => fetchActiveRequest())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [profile]);

  const fetchActiveRequest = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from('ride_requests')
      .select('id, ride_id, status, seats_count, pin_code, pin_used, pin_verified_at, ride:rides!ride_requests_ride_id_fkey(origin_address, destination_address)')
      .eq('passenger_id', profile.id)
      .in('status', ['accepted', 'driver_arrived'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    setActiveRequest(data as unknown as ActiveRequest | null);
  };

  const fetchRides = async () => {
    const { data, error } = await supabase
      .from('rides')
      .select(`
        *, ride_stops(address, lat, lng, stop_order),
        driver:public_profiles!rides_driver_id_fkey(full_name, rating, avatar_url, car_model, car_color, spoken_languages)
      `)
      .in('status', DISCOVERABLE_RIDE_STATUSES)
      .or(joinableRidesFilter())
      .neq('category', 'airport')
      .gt('available_seats', 0)
      .order('departure_time', { ascending: true })
      .limit(100);
    if (!error && data) setRides(await filterJoinableRides(data as unknown as Ride[]));
    setSearchReady(!error);
    setLoading(false);
  };

  const segmentSearch = useSearchSegmentSeats(rides, searchFrom, searchTo);
  const filteredRides = rides.filter(ride => {
    return !segmentSearch.active || (segmentSearch.counts[ride.id] ?? 0) > 0;
  });

  useSearchMetrics('passenger', JSON.stringify([searchFrom, searchTo]), Boolean(searchFrom.trim() || searchTo.trim()), searchReady && !loading && !segmentSearch.loading, filteredRides.length);

  const liveLocations = useLiveRideLocations(liveMapCandidates, true);
  const viewer = useViewerLocation();
  const allLiveRides = useMemo(() => liveMapCandidates.filter(ride => isLiveMapRide(ride, liveLocations[ride.driver_id])), [liveMapCandidates, liveLocations]);
  // With the viewer's position known, keep only rides whose driver or remaining road comes within 20 km.
  const liveRides = useMemo(() => viewer.position
    ? allLiveRides.filter(ride => isRideNearViewer(viewer.position!, currentRideRoute(ride), liveLocations[ride.driver_id]))
    : allLiveRides, [allLiveRides, liveLocations, viewer.position]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const gasStations = useGasStations();
  const mapMarkers = useMemo(() => [
    // Drawn first so a driver's photo at the same spot stays on top and tappable.
    ...(viewer.position ? [{ id: 'viewer-position', lat: viewer.position[1], lng: viewer.position[0], type: 'passenger' as const, popup: 'Tvoja poloha' }] : []),
    ...liveRides.flatMap(ride => {
      const live = liveLocations[ride.driver_id];
      if (!live) return [];
      return [{
        id: ride.id,
        lat: live.lat,
        lng: live.lng,
        type: isCurrentLocation(live, nowTick) ? 'live-driver' as const : 'driver-avatar' as const,
        avatarUrl: ride.driver?.avatar_url ?? null,
        label: ride.driver?.full_name ?? 'Vodič',
        compact: true,
      }];
    }),
    ...gasStations,
  ], [liveRides, liveLocations, gasStations, nowTick, viewer.position]);

  const selectedMapRide = useMemo(() => {
    return liveRides.find(ride => ride.id === selectedMapRideId) ?? null;
  }, [liveRides, selectedMapRideId]);
  const selectedMapLocation = selectedMapRide ? liveLocations[selectedMapRide.driver_id] : undefined;
  const selectedMapRoute = selectedMapRide ? currentRideRoute(selectedMapRide) : null;
  const selectedMapCenter: [number, number] | undefined = selectedMapLocation
    ? [selectedMapLocation.lng, selectedMapLocation.lat]
    : selectedMapRoute?.[0] ?? viewer.position ?? undefined;
  const selectedLocationIsCurrent = isCurrentLocation(selectedMapLocation, nowTick);

  const handleMarkerClick = (id: string) => {
    setSelectedMapRideId(prev => (prev === id ? null : id));
  };

  return (
    <div className="min-h-screen bg-background dashboard-page pb-32 md:pb-8 overflow-x-hidden">
      <Navigation />

      <div className="dashboard-content mx-auto px-4 sm:px-6 pt-6 pb-8 sm:pt-10">
        {/* HERO */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="dashboard-heading mb-6 sm:mb-8"
        >
          <p className="section-label mb-2 truncate">Pasažier · {formatDbDate(new Date().toISOString(), 'EEEE, d. MMM', { locale: sk })}</p>
          <h1 className="text-3xl sm:text-5xl leading-tight font-bold tracking-normal break-words">
            Kam dnes,{' '}
            <span className="text-primary break-words">{profile?.full_name?.split(' ')[0]}?</span>
          </h1>
        </motion.div>



        {/* ACTIVE RIDE PIN BANNER */}
        {activeRequest && activeRequest.pin_code && !activeRequest.pin_used && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="dashboard-pin rounded-lg p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary-foreground/10 flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4 sm:w-5 sm:h-5 text-primary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-primary-foreground/80 font-semibold mb-0.5">
                    {activeRequest.status === 'driver_arrived' ? 'Vodič je na mieste · ukáž PIN' : 'Tvoj PIN pre vodiča'}
                  </p>
                  <p className="display-mono text-2xl sm:text-4xl text-primary-foreground tracking-[0.25em] leading-none">
                    {activeRequest.pin_code}
                  </p>
                  {activeRequest.ride && (
                    <p className="text-[11px] text-primary-foreground/80 mt-2 truncate">
                      {activeRequest.ride.origin_address} → {activeRequest.ride.destination_address} · {activeRequest.seats_count ?? 1} miest
                    </p>
                  )}
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1 gap-2 rounded-full"
                  onClick={() => setQrOpen(true)}
                >
                  <QrCode className="w-4 h-4" />
                  Zobraziť QR
                </Button>
                <Link to={`/track/${activeRequest.id}`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full gap-1 rounded-full bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                    Detail
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}

        {activeRequest?.pin_code && (
          <PinQrDialog open={qrOpen} onOpenChange={setQrOpen} pin={activeRequest.pin_code} />
        )}





        {/* SEARCH BAR — flat hairline */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-8"
        >
          <div className="dashboard-search p-2 sm:p-3">
            <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-1">
              <LocationSearchInput
                value={searchFrom}
                onChange={setSearchFrom}
                placeholder="Odkiaľ?"
                showGps
                className="flex-1 min-w-0"
                inputClassName="h-12 border-0 bg-transparent !shadow-none focus-visible:ring-0 text-[15px] font-medium"
                leftDot={<div className="w-2 h-2 rounded-full bg-primary" />}
              />
              <div className="hidden sm:block w-px bg-border my-2" />
              <LocationSearchInput
                value={searchTo}
                onChange={setSearchTo}
                placeholder="Kam?"
                className="flex-1 min-w-0"
                inputClassName="h-12 border-0 bg-transparent !shadow-none focus-visible:ring-0 text-[15px] font-medium"
                leftDot={<div className="w-2 h-2 rounded-full border border-primary" />}
              />
              <Link to="/search" className="sm:shrink-0">
                <Button size="lg" className="w-full sm:w-auto gap-2 h-12 rounded-lg px-6">
                  <Search className="w-4 h-4" />
                  Hľadať
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>

        <div className="dashboard-layout">
        {/* MAP */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="dashboard-map-section"
        >
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-lg font-bold tracking-tight">Jazdy naživo</h2>
            <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground tabular-nums">{viewer.position ? 'Do 20 km' : 'Naživo'}: {liveRides.length}</span>
          </div>
          <div className="dashboard-map overflow-hidden relative">
            <Map
              className="h-[340px] lg:h-[460px]"
              center={selectedMapCenter}
              markers={mapMarkers}
              onMarkerClick={handleMarkerClick}
              route={selectedMapRoute ?? undefined}
              key={viewer.position ? 'nearby' : 'all'}
              zoom={viewer.position ? 9 : 7}
              preferStatic={false}
            />
            <AnimatePresence>
              {selectedMapRide && (
                <motion.div
                  key={selectedMapRide.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  className="relative z-10 m-3 bg-background border border-border rounded-lg p-4 shadow-glass-lg"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-full bg-muted overflow-hidden border border-border flex items-center justify-center font-semibold shrink-0">
                      {selectedMapRide.driver?.avatar_url ? (
                        <img src={selectedMapRide.driver.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (selectedMapRide.driver?.full_name?.charAt(0) || '?')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-bold text-sm truncate">{selectedMapRide.driver?.full_name}</p>
                        <span className="inline-flex items-center gap-1 text-[9px] font-mono uppercase bg-success/10 text-success px-1.5 py-0.5 rounded-sm">
                          <Radio className="w-2 h-2" /> {selectedLocationIsCurrent ? 'Naživo' : 'Prebieha'}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1 mb-2">
                        <Star className="w-2.5 h-2.5 fill-foreground text-foreground" />
                        <span className="tabular-nums">{selectedMapRide.driver?.rating?.toFixed(1) || '5.0'}</span>
                        {selectedMapRide.driver?.car_model && <span className="truncate">· {selectedMapRide.driver.car_model}</span>}
                      </p>
                      <DriverSpokenLanguages languages={selectedMapRide.driver?.spoken_languages} />
                      <div className="text-xs space-y-1 my-3">
                        <div className="flex gap-2"><span className="text-muted-foreground shrink-0">Odkiaľ:</span><span className="truncate font-medium">{selectedMapRide.origin_address}</span></div>
                        <div className="flex gap-2"><span className="text-muted-foreground shrink-0">Kam:</span><span className="truncate font-medium">{selectedMapRide.destination_address}</span></div>
                      </div>
                      <div className="mb-3 space-y-1.5 text-[11px]">
                        <p className={`flex items-center gap-1.5 ${selectedLocationIsCurrent ? 'text-success' : 'text-muted-foreground'}`} aria-live="polite">
                          <Clock3 className="w-3.5 h-3.5 shrink-0" />
                          {locationAgeLabel(selectedMapLocation, nowTick)}
                        </p>
                        <p className="flex items-center gap-1.5 text-muted-foreground">
                          <RouteIcon className="w-3.5 h-3.5 shrink-0" />
                          {selectedMapRoute ? (selectedMapRide.live_route_polyline ? 'Aktuálna trasa zmenená vodičom' : 'Aktuálna uložená trasa jazdy') : 'Uložená cestná trasa nie je dostupná'}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                          <span className="tabular-nums">{formatDbDate(selectedMapRide.departure_time, 'd. MMM HH:mm', { locale: sk })}</span>
                          <span>· <Users className="w-3 h-3 inline" /> {selectedMapRide.full_route_seats === 0 ? 'Na časti trasy' : selectedMapRide.full_route_seats ?? selectedMapRide.available_seats}</span>
                          <span>· {selectedMapRide.price_per_seat}€</span>
                        </div>
                        <Button size="sm" className="rounded-full h-8 text-xs" onClick={() => navigate(`/ride/${selectedMapRide.id}`)}>
                          Detail jazdy
                        </Button>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" aria-label="Zavrieť detail jazdy" onClick={() => setSelectedMapRideId(null)} className="h-8 w-8 text-muted-foreground shrink-0">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {liveMapError ? (
              <div role="alert" className="absolute inset-x-3 top-3 z-10 bg-background/95 border border-border rounded-xl px-3 py-2 text-[11px] text-muted-foreground">
                Živé jazdy sa nepodarilo načítať. <button type="button" className="underline" onClick={() => void refetchLiveMap()}>Skúsiť znova</button>
              </div>
            ) : liveMapLoading ? (
              <div role="status" className="absolute inset-x-3 top-3 z-10 bg-background/95 border border-border rounded-xl px-3 py-2 text-[11px] text-muted-foreground">Načítavam prebiehajúce jazdy…</div>
            ) : liveRides.length === 0 ? (
              <div className="absolute inset-x-3 top-3 z-10 bg-background/95 border border-border rounded-xl px-3 py-2 text-[11px] text-muted-foreground">
                {viewer.position ? 'Do 20 km od teba teraz nejde žiadna jazda.' : 'Momentálne neprebieha žiadna jazda.'}
              </div>
            ) : selectedMapRide && !selectedLocationIsCurrent ? (
              <div className="absolute inset-x-3 top-3 z-10 bg-background/95 border border-border rounded-xl px-3 py-2 text-[11px] text-muted-foreground">
                Trasa je viditeľná. Na čerstvú polohu vybraného vodiča zatiaľ čakáme.
              </div>
            ) : !viewer.position ? (
              <div className="absolute inset-x-3 top-3 z-10 bg-background/95 border border-border rounded-xl px-3 py-2 text-[11px] text-muted-foreground flex flex-wrap items-center justify-between gap-2">
                <span>
                  {viewer.status === 'denied' ? 'Poloha je v zariadení vypnutá, preto vidíš všetky jazdy.'
                    : viewer.status === 'unavailable' ? 'Polohu sa nepodarilo zistiť, preto vidíš všetky jazdy.'
                    : viewer.status === 'loading' ? 'Zisťujem tvoju polohu…'
                    : 'Vidíš všetky prebiehajúce jazdy.'}
                </span>
                {viewer.status !== 'loading' && (
                  <button type="button" className="font-semibold text-primary underline" onClick={viewer.request}>
                    Len do 20 km odo mňa
                  </button>
                )}
              </div>
            ) : null}
          </div>
        </motion.div>

        {/* RESULTS */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="dashboard-rides-section min-w-0"
        >
          <div className="flex items-baseline justify-between mb-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">Live · Aktuálne</p>
              <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em]">Najbližšie jazdy</h2>
            </div>
            {filteredRides.length > 0 && (
              <span className="text-xs text-muted-foreground tabular-nums shrink-0">{filteredRides.length} výsledkov</span>
            )}
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="dashboard-ride-card p-5 animate-pulse">
                  <div className="h-4 bg-foreground/10 rounded w-3/4 mb-3" />
                  <div className="h-4 bg-foreground/10 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredRides.length === 0 ? (
            <div className="dashboard-empty py-10 sm:py-14 text-center">
              <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Search className="w-6 h-6 text-primary" strokeWidth={1.6} />
              </div>
              <h3 className="text-base font-bold tracking-tight mb-1">Žiadne jazdy</h3>
              <p className="text-sm text-muted-foreground mb-5">Skús upraviť vyhľadávanie</p>
              <Button variant="outline" size="sm" className="rounded-lg" onClick={() => { setSearchFrom(''); setSearchTo(''); }}>
                Vymazať filtre
              </Button>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {filteredRides.map((ride, index) => {
                const time = formatDbDate(ride.departure_time, 'HH:mm', { locale: sk });
                const date = formatDbDate(ride.departure_time, 'd. MMM', { locale: sk });
                const isLive = ride.status === 'in_progress';
                return (
                  <motion.div
                    key={ride.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * Math.min(index, 8), ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -2 }}
                  >
                    <Link to={`/ride/${ride.id}`} className="block">
                      <div className={`dashboard-ride-card relative overflow-hidden transition-colors duration-200 group ${isLive ? "dashboard-ride-live" : ""}`}>
                        <div className="relative p-4 sm:p-5">
                          {/* Top: date + LIVE + price */}
                          <div className="flex items-center justify-between mb-4 gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-muted text-muted-foreground rounded-md px-2.5 py-1">
                                <span className="tabular-nums text-foreground/80">{date}</span>
                              </span>
                              {isLive && (
                                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase bg-success/10 text-success px-2 py-1 rounded-md">
                                  <span className="relative flex w-2 h-2">
                                    <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-80 animate-ping" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
                                  </span>
                                  Live
                                </span>
                              )}
                            </div>
                            <div className="flex items-baseline gap-0.5 shrink-0">
                              <span className="display-mono text-2xl sm:text-3xl font-extrabold text-foreground leading-none tracking-tight">
                                {ride.price_per_seat}
                              </span>
                              <span className="text-sm text-muted-foreground font-semibold">€</span>
                            </div>
                          </div>

                          {/* Route */}
                          <div className="flex gap-3.5">
                            <div className="flex flex-col items-center pt-1">
                              <span className="text-[11px] font-mono font-bold tabular-nums text-foreground">{time}</span>
                              <div className="flex flex-col items-center flex-1 my-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-primary/10" />
                                <div className="w-px flex-1 min-h-[22px] bg-border my-1.5" />
                                <div className="w-2.5 h-2.5 rounded-full bg-background border-2 border-primary" />
                              </div>
                            </div>
                            <div className="flex-1 flex flex-col justify-between py-0.5 min-w-0">
                              <div className="truncate font-bold text-[14px] sm:text-[15px] tracking-tight">{ride.origin_address}</div>
                              <div className="h-3 sm:h-5" />
                              <div className="truncate font-bold text-[14px] sm:text-[15px] tracking-tight">{ride.destination_address}</div>
                            </div>
                          </div>

                          {/* Footer */}
                          <div className="flex items-center justify-between mt-4 pt-4 border-t border-foreground/10 gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="relative w-10 h-10 rounded-full bg-muted border border-border flex items-center justify-center text-foreground font-semibold text-sm shrink-0 overflow-hidden">
                                {ride.driver?.avatar_url ? (
                                  <img src={ride.driver.avatar_url} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  ride.driver?.full_name?.charAt(0) || '?'
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-[13px] truncate tracking-tight leading-tight">{ride.driver?.full_name}</p>
                                <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                                  <Star className="w-2.5 h-2.5 fill-warning text-warning" />
                                  <span className="tabular-nums font-bold text-foreground/80">{ride.driver?.rating?.toFixed(1) || '5.0'}</span>
                                  {ride.driver?.car_model && (
                                    <span className="truncate ml-1">· {ride.driver.car_model}</span>
                                  )}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground bg-muted rounded-md px-2 py-1.5">
                                <Users className="w-3 h-3" />
                                <span className="tabular-nums">{segmentSearch.active ? segmentSearch.counts[ride.id] : ride.full_route_seats === 0 ? "Na časti trasy" : ride.full_route_seats ?? ride.available_seats}</span>
                              </span>
                              <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                              </div>
                            </div>
                          </div>
                          <DriverSpokenLanguages languages={ride.driver?.spoken_languages} />
                          <RouteChangeHistory history={ride.route_change_history} liveRoute={ride.live_route_polyline} />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
        </div>
      </div>
    </div>
  );
};

export default PassengerDashboard;
