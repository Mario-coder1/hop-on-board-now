import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SPOKEN_LANGUAGES } from '@/lib/spokenLanguages';
import VerifiedDriverBadge from '@/components/VerifiedDriverBadge';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Repeat,
  Calendar,
  Car,
  Loader2,
  Locate,
  MessageCircle,
  Phone,
  Star,
  Users,
  Dog,
  Cigarette,
  Briefcase,
  Music,
  Wind,
  Coffee,
  Info,
  Timer,
} from 'lucide-react';
import Navigation from '@/components/Navigation';
import Map from '@/components/Map';
import AddressSearch from '@/components/AddressSearch';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { sk } from 'date-fns/locale';
import { formatDbDate, parseDbTimestamp } from '@/lib/datetime';
import SEO from '@/components/SEO';
import RideBadge from '@/components/RideBadge';
import ShareRideButton from '@/components/ShareRideButton';
import DriverLastKnownLocation from '@/components/DriverLastKnownLocation';
import { useSegmentSeats } from '@/hooks/useSegmentSeats';
import { usePickupPassed } from '@/hooks/usePickupPassed';
import BookingSeatSelector from '@/components/BookingSeatSelector';

import { CancellationDialog } from '@/components/CancellationDialog';
import { RidePaymentCheckout } from '@/components/RidePaymentCheckout';
import { isRideJoinable } from '@/lib/rideDiscovery';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { sendPushNotification } from '@/hooks/usePushNotifications';
import { getStripeEnvironment, isPaymentsEnabled } from '@/lib/stripe';
import { useGasStations } from '@/hooks/useGasStations';
import { computeRidePrice } from '@/lib/ridePricing';
import { isPointNearRoute, parseRoutePolyline, type LngLat } from '@/lib/routeProximity';

const MAPBOX_TOKEN =
  'pk.eyJ1IjoibWFyaWtveGQiLCJhIjoiY21qYjVkajVyMGRhaTNlc2QzbnpqY3p0eiJ9.P4mbLpcwyogmes1wzFsl8g';

type RequestStatus =
  | 'pending'
  | 'accepted'
  | 'driver_arrived'
  | 'rejected'
  | 'picked_up'
  | 'completed'
  | null;

interface RideStop {
  id: string;
  address: string;
  lat: number;
  lng: number;
  stop_order: number;
}

interface RideDetailData {
  id: string;
  driver_id: string;
  origin_address: string;
  destination_address: string;
  origin_lat: number;
  origin_lng: number;
  destination_lat: number;
  destination_lng: number;
  departure_time: string;
  available_seats: number;
  full_route_seats: number | null;
  total_seats: number | null;
  luggage_capacity?: number | null;
  category?: string | null;
  price_per_seat: number;
  status: string;
  pets_allowed: boolean | null;
  smoking_allowed: boolean | null;
  luggage_allowed: boolean | null;
  music_allowed: boolean | null;
  ac_allowed: boolean | null;
  food_allowed: boolean | null;
  gas_station_id: string | null;
  route_polyline: string | null;
  max_detour_km: number | null;
  gas_station: {
    id: string;
    name: string;
    address: string;
    lat: number;
    lng: number;
    discount_note: string | null;
  } | null;
  driver: {
    id: string | null;
    full_name: string | null;
    avatar_url: string | null;
    rating: number | null;
    bio: string | null;
    car_model: string | null;
    car_color: string | null;
    total_rides: number | null;
    spoken_languages?: string[] | null;
  } | null;
}

interface AcceptedPassenger {
  id: string;
  seats_count: number;
  pickup_address: string;
  pickup_lat: number;
  pickup_lng: number;
  passenger: {
    full_name: string | null;
  } | null;
}

type DriverContact = {
  phone: string | null;
  license_plate: string | null;
};

const RideDetail = () => {
  const isOwnRideShareIntent = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('share') === '1';
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { toast } = useToast();

  const [ride, setRide] = useState<RideDetailData | null>(null);
  const [loading, setLoading] = useState(true);

  const [requesting, setRequesting] = useState(false);
  const [message, setMessage] = useState('');
  const [luggageCount, setLuggageCount] = useState(1);
  const [seatsCount, setSeatsCount] = useState(1);
  const [requestedSeats, setRequestedSeats] = useState(1);

  const [hasRequested, setHasRequested] = useState(false);
  const [requestStatus, setRequestStatus] = useState<RequestStatus>(null);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  const [acceptedPassengers, setAcceptedPassengers] = useState<AcceptedPassenger[]>([]);
  const [pendingCount, setPendingCount] = useState(0);

  const [stops, setStops] = useState<RideStop[]>([]);

  const [pickup, setPickup] = useState<{ address: string; lat: number; lng: number }>({
    address: '',
    lat: 0,
    lng: 0,
  });
  const [dropoff, setDropoff] = useState<{ address: string; lat: number; lng: number }>({
    address: '',
    lat: 0,
    lng: 0,
  });
  const [gettingPickupLocation, setGettingPickupLocation] = useState(false);
  const pickupProgress = usePickupPassed(ride?.id, ride?.driver_id ?? null, pickup.lat, pickup.lng);

  const [driverContact, setDriverContact] = useState<DriverContact | null>(null);

  // Firemný benefit (zamestnanecké jazdy hradené firmou)
  const [benefit, setBenefit] = useState<{
    member: boolean;
    company_name?: string;
    per_ride_limit?: number;
    remaining_rides?: number;
    remaining_amount?: number;
    workdays_only?: boolean;
  } | null>(null);

  const loadBenefit = useCallback(async () => {
    if (!profile?.id) return;
    const { data } = await supabase.rpc('my_company_benefit');
    setBenefit((data ?? { member: false }) as any);
  }, [profile?.id]);

  useEffect(() => {
    void loadBenefit();
  }, [loadBenefit]);

  // Po odchode sa dá pripojiť len ak je vodič aktívny v appke alebo sa hýbe (overuje server)
  const [serverJoinable, setServerJoinable] = useState<boolean | null>(null);
  useEffect(() => {
    if (!ride?.id) return;
    let off = false;
    const check = () => supabase.rpc('is_ride_joinable', { _ride_id: ride.id }).then(({ data }) => { if (!off) setServerJoinable(data === true); });
    void check();
    const t = setInterval(check, 60000);
    return () => { off = true; clearInterval(t); };
  }, [ride?.id]);

  // Prvá rezervácia zdarma / odmena za pozvanie
  const [freeCredits, setFreeCredits] = useState(0);
  const loadCredits = useCallback(async () => {
    if (!profile?.id) return;
    const { data } = await supabase.rpc('my_booking_credits');
    setFreeCredits(Number((data as any)?.free_credits ?? 0));
  }, [profile?.id]);
  useEffect(() => { void loadCredits(); }, [loadCredits]);


  const isDriver = useMemo(() => {
    if (!profile || !ride) return false;
    return profile.id === ride.driver_id;
  }, [profile, ride]);

  const canSeeDriverContact = useMemo(() => {
    if (!profile || !ride) return false;
    if (isDriver) return true;
    return (
      requestStatus === 'accepted' ||
      requestStatus === 'driver_arrived' ||
      requestStatus === 'picked_up' ||
      requestStatus === 'completed'
    );
  }, [profile, ride, isDriver, requestStatus]);

  // Proportional price preview based on selected pickup/dropoff
  const priceEstimate = useMemo(() => {
    if (!ride || !pickup.lat || !Number.isSafeInteger(seatsCount) || seatsCount < 1) return null;
    return computeRidePrice({
      pricePerSeat: Number(ride.price_per_seat),
      origin: [ride.origin_lng, ride.origin_lat],
      destination: [ride.destination_lng, ride.destination_lat],
      pickup: [pickup.lng, pickup.lat],
      dropoff: dropoff.lat ? [dropoff.lng, dropoff.lat] : null,
      routePolyline: ride.route_polyline,
      seatsCount,
      freeSeat: freeCredits > 0 && !benefit?.member,
    });
  }, [ride, pickup, dropoff, seatsCount, freeCredits, benefit?.member]);

  const { seats: segmentSeats, loading: segmentLoading } = useSegmentSeats(ride?.id, pickup, dropoff, ride?.available_seats);
  const bookingSeats = segmentSeats ?? 0;

  // Display the same persisted road geometry used by booking and pricing.
  // Missing geometry may be drawn by Directions, but must not introduce a new
  // booking restriction based on a route the driver never selected.
  const savedRoadRoute = useMemo(() => parseRoutePolyline(ride?.route_polyline), [ride?.route_polyline]);

  // Verify pickup/dropoff lie within reasonable distance from the ride's route.
  // Threshold = max(driver's declared detour, 15 km default).
  const routeCheck = useMemo(() => {
    if (!ride) return { pickupOk: true, dropoffOk: true, thresholdKm: 0 };
    const detourKm = Math.max(Number(ride.max_detour_km) || 0, 15);
    const thresholdM = detourKm * 1000;
    const route = savedRoadRoute;
    const origin: LngLat = [Number(ride.origin_lng), Number(ride.origin_lat)];
    const dest: LngLat = [Number(ride.destination_lng), Number(ride.destination_lat)];
    const pickupOk = !pickup.lat
      ? true
      : isPointNearRoute([pickup.lng, pickup.lat], route, origin, dest, thresholdM, true);
    const dropoffOk = !dropoff.lat
      ? true
      : isPointNearRoute([dropoff.lng, dropoff.lat], route, origin, dest, thresholdM, true);
    return { pickupOk, dropoffOk, thresholdKm: detourKm };
  }, [ride, pickup, dropoff, savedRoadRoute]);

  useEffect(() => {
    if (!id) return;
    void fetchRide();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    void checkExistingRequest();
    void fetchAcceptedPassengers();
    void fetchStops();
  }, [id, profile?.id]);

  // Realtime: keep request status in sync so UI reflects driver actions immediately
  useEffect(() => {
    if (!id || !profile?.id) return;
    const channel = supabase
      .channel(`ride-detail-${id}-${profile.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'ride_requests',
          filter: `passenger_id=eq.${profile.id}`,
        },
        (payload: any) => {
          const row = (payload.new || payload.old) as { ride_id?: string } | null;
          if (row?.ride_id && row.ride_id !== id) return;
          void checkExistingRequest();
          void fetchAcceptedPassengers();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ride_requests', filter: `ride_id=eq.${id}` },
        () => { void fetchAcceptedPassengers(); }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'rides', filter: `id=eq.${id}` },
        () => { void fetchRide(); }
      )

      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [id, profile?.id]);

  // Auto-navigate passenger to live tracking when driver accepts the request
  const autoRedirectedRef = useRef(false);
  useEffect(() => {
    if (autoRedirectedRef.current) return;
    if (!requestId) return;
    if (requestStatus === 'accepted' || requestStatus === 'driver_arrived' || requestStatus === 'picked_up') {
      autoRedirectedRef.current = true;
      toast({ title: 'Vodič schválil tvoju jazdu 🎉', description: 'Presúvam ťa na živé sledovanie…' });
      setTimeout(() => navigate(`/track/${requestId}`), 800);
    }
  }, [requestStatus, requestId, navigate, toast]);


  // Removed: Default pickup = origin - now passengers must specify their own pickup location

  useEffect(() => {
    if (!ride || !profile || !canSeeDriverContact) {
      setDriverContact(null);
      return;
    }

    const fetchContact = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('phone, license_plate')
        .eq('id', ride.driver_id)
        .maybeSingle();

      if (!error && data) {
        setDriverContact({
          phone: data.phone ?? null,
          license_plate: data.license_plate ?? null,
        });
      }
    };

    void fetchContact();
  }, [ride?.driver_id, profile?.id, canSeeDriverContact]);

  const fetchRide = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('rides')
      .select(
        `
          id,
          driver_id,
          origin_address,
          destination_address,
          origin_lat,
          origin_lng,
          destination_lat,
          destination_lng,
          departure_time,
          available_seats,
          full_route_seats,
          total_seats,
          luggage_capacity,
          category,
          price_per_seat,
          status,
          pets_allowed,
          smoking_allowed,
          luggage_allowed,
          music_allowed,
          ac_allowed,
          food_allowed,
          route_polyline,
          max_detour_km,
          gas_station_id,
          gas_station:gas_stations!rides_gas_station_id_fkey(
            id, name, address, lat, lng, discount_note
          ),
          driver:public_profiles!rides_driver_id_fkey(
            id,
            full_name,
            avatar_url,
            rating,
            bio,
            car_model,
            car_color,
            total_rides,
            spoken_languages
          )
        `
      )
      .eq('id', id)
      .single();

    if (error) {
      toast({
        title: 'Chyba',
        description: error.message,
        variant: 'destructive',
      });
      setRide(null);
      setLoading(false);
      return;
    }

    setRide(data as unknown as RideDetailData);
    setLoading(false);
  };

  const checkExistingRequest = async () => {
    if (!profile || !id) {
      setHasRequested(false);
      setRequestStatus(null);
      return;
    }

    // Zrušené / odmietnuté / dokončené žiadosti neblokujú nové pripojenie
    const { data } = await supabase
      .from('ride_requests')
      .select('id, status, created_at, seats_count')
      .eq('ride_id', id)
      .eq('passenger_id', profile.id)
      .in('status', ['pending', 'accepted', 'driver_arrived', 'picked_up'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    setHasRequested(!!data);
    setRequestStatus((data?.status as RequestStatus) ?? null);
    setRequestId((data?.id as string) ?? null);
    setRequestedSeats(data?.seats_count ?? 1);
  };

  const handleCancelRequest = async (reason: string) => {
    if (!requestId || !ride || !profile) return;
    setCancelling(true);
    const wasAccepted = requestStatus === 'accepted' || requestStatus === 'driver_arrived';

    const { error } = await supabase
      .from('ride_requests')
      .update({ status: 'cancelled', cancellation_reason: reason, cancelled_at: new Date().toISOString() })
      .eq('id', requestId);

    if (error) {
      toast({ title: 'Chyba', description: 'Nepodarilo sa zrušiť žiadosť.', variant: 'destructive' });
      setCancelling(false);
      return;
    }


    if (isPaymentsEnabled()) {
      try {
        await supabase.functions.invoke('refund-ride-payment', {
          body: { request_id: requestId, environment: getStripeEnvironment() },
        });
      } catch (e) {
        console.error('refund error', e);
      }
    }

    try {
      const passengerName = profile?.full_name || 'Pasažier';
      await sendPushNotification(
        ride.driver_id,
        '❌ Zrušená rezervácia',
        `${passengerName} zrušil rezerváciu. Dôvod: ${reason}`,
        { type: 'booking_cancelled', reason }
      );
    } catch (err) {
      console.error('push error', err);
    }

    toast({
      title: 'Žiadosť zrušená',
      description: wasAccepted
        ? 'Vaša rezervácia bola zrušená a miesto bolo uvoľnené.'
        : 'Vaša žiadosť bola zrušená.',
    });

    setCancelOpen(false);
    setCancelling(false);
    void checkExistingRequest();
    void fetchRide();
  };

  const fetchAcceptedPassengers = async () => {
    if (!id) return;

    const { data } = await supabase
      .from('ride_requests')
      .select(
        `
          id,
          status,
          seats_count,
          pickup_address,
          pickup_lat,
          pickup_lng,
          passenger:public_profiles!ride_requests_passenger_id_fkey(full_name)
        `
      )
      .eq('ride_id', id)
      .in('status', ['pending', 'accepted', 'driver_arrived', 'picked_up']);

    if (data) {
      const rows = data as unknown as (AcceptedPassenger & { status: string })[];
      setAcceptedPassengers(rows.filter((r) => r.status !== 'pending'));
      setPendingCount(rows.filter((r) => r.status === 'pending').length);
    }
  };


  const fetchStops = async () => {
    if (!id) return;

    const { data } = await supabase
      .from('ride_stops')
      .select('id, address, lat, lng, stop_order')
      .eq('ride_id', id)
      .order('stop_order', { ascending: true });

    if (data) {
      setStops(data as RideStop[]);
    }
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&language=sk`
      );
      const data = await response.json();
      return data.features?.[0]?.place_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } catch {
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  };

  const getPickupFromCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: 'Chyba',
        description: 'Geolokácia nie je podporovaná vo vašom prehliadači.',
        variant: 'destructive',
      });
      return;
    }

    setGettingPickupLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const address = await reverseGeocode(latitude, longitude);
        setPickup({ address, lat: latitude, lng: longitude });
        setGettingPickupLocation(false);
      },
      () => {
        setGettingPickupLocation(false);
        toast({
          title: 'Chyba',
          description: 'Nepodarilo sa získať vašu polohu. Povoľte prístup k polohe.',
          variant: 'destructive',
        });
      },
      { enableHighAccuracy: true }
    );
  };

  const handleRequest = async () => {
    if (!profile || !ride) return;
    if (!pickup.lat || !pickup.lng || !pickup.address) {
      toast({ title: 'Chyba', description: 'Vyberte miesto nastúpenia.', variant: 'destructive' });
      return;
    }
    if (!Number.isSafeInteger(seatsCount) || seatsCount < 1 || bookingSeats < seatsCount || segmentLoading) {
      toast({ title: 'Nedostatok miest', description: 'Vyberte platný počet cestujúcich podľa voľných miest na vašom úseku.', variant: 'destructive' });
      return;
    }
    if (!routeCheck.pickupOk) {
      toast({
        title: 'Mimo trasy',
        description: `Miesto nastúpenia je príliš ďaleko od trasy vodiča (max ${routeCheck.thresholdKm} km). Vyberte miesto bližšie k trase.`,
        variant: 'destructive',
      });
      return;
    }
    if (!routeCheck.dropoffOk) {
      toast({
        title: 'Mimo trasy',
        description: `Miesto vystúpenia je príliš ďaleko od trasy vodiča (max ${routeCheck.thresholdKm} km). Vyberte miesto bližšie k trase.`,
        variant: 'destructive',
      });
      return;
    }
    // Platby zapnuté a nejde o firemnú jazdu → najprv zaplatiť rezervačný poplatok
    const { data: passed, error: progressError } = await supabase.rpc('is_pickup_passed', {
      _ride_id: ride.id, _pickup_lat: pickup.lat, _pickup_lng: pickup.lng,
    });
    if (progressError || passed) {
      toast({ title: 'Nástup nie je dostupný', description: passed
        ? 'Vodič podľa poslednej uloženej polohy už prešiel vaše miesto nastúpenia. Vyberte miesto ďalej po trase.'
        : 'Nepodarilo sa overiť miesto nastúpenia. Skúste to znova.', variant: 'destructive' });
      return;
    }
    if (benefit?.member) {
      setRequesting(true);
      try {
        const { error } = await supabase.rpc('book_company_group_ride', {
          _ride_id: ride.id, _pickup_address: pickup.address, _pickup_lat: pickup.lat, _pickup_lng: pickup.lng,
          _dropoff_address: dropoff.address || '', _dropoff_lat: dropoff.lat || null, _dropoff_lng: dropoff.lng || null,
          _message: bookingMessage || null, _seats_count: seatsCount,
        });
        if (error) throw error;
        await loadBenefit();
        await checkExistingRequest();
        toast({ title: 'Žiadosť odoslaná', description: `${seatsCount} miest. Jazdu hradí ${benefit.company_name}. Vodič schváli vašu žiadosť.` });
      } catch (e: any) {
        toast({ title: 'Chyba', description: e.message || 'Nepodarilo sa odoslať žiadosť.', variant: 'destructive' });
      } finally { setRequesting(false); }
      return;
    }
    if (!benefit?.member && freeCredits > 0 && seatsCount === 1) {
      setRequesting(true);
      try {
        const { error } = await supabase.rpc('book_free_ride', {
          _ride_id: ride.id, _pickup_address: pickup.address, _pickup_lat: pickup.lat, _pickup_lng: pickup.lng,
          _dropoff_address: dropoff.address || '', _dropoff_lat: dropoff.lat ?? null, _dropoff_lng: dropoff.lng ?? null,
          _message: bookingMessage || null,
        } as any);
        if (error) throw error;
        toast({ title: 'Žiadosť odoslaná', description: 'Rezervácia je zdarma. Vodič dostane upozornenie a schváli tvoju žiadosť.' });
        await loadCredits();
        window.location.reload();
      } catch (e: any) {
        toast({ title: 'Chyba', description: e.message || 'Nepodarilo sa odoslať žiadosť.', variant: 'destructive' });
      } finally {
        setRequesting(false);
      }
      return;
    }
    if (isPaymentsEnabled() && !benefit?.member) {
      setShowCheckout(true);
      return;
    }
    setRequesting(true);
    try {
      const { data: inserted, error } = await supabase.from('ride_requests').insert({
        ride_id: ride.id,
        passenger_id: profile.id,
        seats_count: seatsCount,
        pickup_address: pickup.address,
        pickup_lat: pickup.lat,
        pickup_lng: pickup.lng,
        dropoff_address: dropoff.address || null,
        dropoff_lat: dropoff.lat || null,
        dropoff_lng: dropoff.lng || null,
        message: bookingMessage || null,
        status: 'pending',
        payment_status: 'unpaid',
        price_per_seat_snapshot: Number(ride.price_per_seat),
      }).select('id').single();
      if (error) throw error;

      await checkExistingRequest();
      toast({
        title: 'Žiadosť odoslaná',
        description: `${seatsCount} miest. Vodič dostane upozornenie a schváli tvoju žiadosť.`,
      });
    } catch (e: any) {
      toast({ title: 'Chyba', description: e.message || 'Nepodarilo sa odoslať žiadosť.', variant: 'destructive' });
    } finally {
      setRequesting(false);
    }
  };


  const requestStatusLabel = useMemo(() => {
    switch (requestStatus) {
      case 'pending':
        return { title: 'Žiadosť odoslaná', desc: 'Čakajte na odpoveď vodiča' };
      case 'accepted':
        return { title: 'Schválené', desc: 'Vodič vás prijal' };
      case 'driver_arrived':
        return { title: 'Vodič je na mieste', desc: 'Príďte k autu' };
      case 'picked_up':
        return { title: 'Ste na ceste', desc: 'Jazda prebieha' };
      case 'completed':
        return { title: 'Dokončené', desc: 'Jazda je ukončená' };
      case 'rejected':
        return { title: 'Zamietnuté', desc: 'Vodič zamietol vašu žiadosť' };
      default:
        return null;
    }
  }, [requestStatus]);

  const ttlDate = useMemo(() => {
    if (!ride?.departure_time) return null;
    const d = parseDbTimestamp(ride.departure_time);
    if (!d) return null;
    d.setHours(d.getHours() + 24);
    return d;
  }, [ride?.departure_time]);

  const gasStations = useGasStations();
  const markers = useMemo(() => {
    if (!ride) return [];

    const base = [
      {
        id: 'origin',
        lat: Number(ride.origin_lat),
        lng: Number(ride.origin_lng),
        type: 'origin' as const,
        popup: `Štart: ${ride.origin_address}`,
      },
      ...stops.map((stop) => ({
        id: `stop-${stop.id}`,
        lat: Number(stop.lat),
        lng: Number(stop.lng),
        type: 'stop' as const,
        popup: `Zastávka ${stop.stop_order}: ${stop.address}`,
      })),
      {
        id: 'dest',
        lat: Number(ride.destination_lat),
        lng: Number(ride.destination_lng),
        type: 'destination' as const,
        popup: `Cieľ: ${ride.destination_address}`,
      },
      ...acceptedPassengers.map((p) => ({
        id: `pickup-${p.id}`,
        lat: Number(p.pickup_lat),
        lng: Number(p.pickup_lng),
        type: 'pickup' as const,
        popup: p.passenger?.full_name
          ? `Pasažier: ${p.passenger.full_name} — ${p.pickup_address}`
          : `Miesto nastúpenia: ${p.pickup_address}`,
      })),
      ...(ride.gas_station ? [{
        id: 'gas-station',
        lat: Number(ride.gas_station.lat),
        lng: Number(ride.gas_station.lng),
        type: 'gas_station' as const,
        popup: `⛽ ${ride.gas_station.name} ${ride.gas_station.discount_note ? '— ' + ride.gas_station.discount_note : ''}`,
      }] : []),
    ];

    const pickupIsDifferentFromOrigin =
      !!pickup.lat &&
      !!pickup.lng &&
      (Number(pickup.lat) !== Number(ride.origin_lat) || Number(pickup.lng) !== Number(ride.origin_lng));

    if (!isDriver && pickupIsDifferentFromOrigin) {
      base.push({
        id: 'your-pickup',
        lat: Number(pickup.lat),
        lng: Number(pickup.lng),
        type: 'pickup' as const,
        popup: `Vaše nastúpenie: ${pickup.address}`,
      });
    }

    return base;
  }, [ride, acceptedPassengers, stops, pickup.lat, pickup.lng, pickup.address, isDriver]);

  const waypoints = useMemo(() => {
    return stops.map((stop) => ({
      lat: Number(stop.lat),
      lng: Number(stop.lng),
    }));
  }, [stops]);

  const isAirport = ride?.category === 'airport';
  const luggageLeft = isAirport && ride?.luggage_capacity != null ? Number(ride.luggage_capacity) : null;
  const luggageTooMany = luggageLeft != null && luggageCount > luggageLeft;
  const bookingMessage = isAirport
    ? [`🧳 Kufre: ${luggageCount}`, message.trim()].filter(Boolean).join('\n')
    : message;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SEO title="Detail jazdy" description="Detail spolujazdy — trasa, cena, vodič, dostupné miesta a možnosť rezervácie cez TakeMe." path="/ride" noindex />
        <Navigation />
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </div>
    );
  }

  if (!ride) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="font-display text-2xl font-bold mb-4">Jazda nenájdená</h1>
          <Button onClick={() => navigate('/search')}>Späť na vyhľadávanie</Button>
        </div>
      </div>
    );
  }

  const driverName = ride.driver?.full_name || 'Vodič';

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navigation />

      <main className="container mx-auto px-4 py-8 pb-32 md:pb-8 max-w-full">
        <h1 className="sr-only">Detail jazdy</h1>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Späť
          </Button>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Info */}
            <section className="lg:col-span-2 space-y-6">
              {/* Route */}
              <article className="p-6 rounded-2xl bg-card border border-border">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-1.5 text-sm font-medium text-foreground bg-muted px-3 py-1.5 rounded-full">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span>{ride.full_route_seats === 0 ? "Miesta na časti jazdy" : `${ride.full_route_seats ?? ride.available_seats} voľných miest`}</span>
                  </div>
                  <ShareRideButton
                    rideId={ride.id}
                    origin={ride.origin_address}
                    destination={ride.destination_address}
                    departureTime={ride.departure_time}
                    pricePerSeat={ride.price_per_seat}
                    seats={ride.available_seats}
                    className="rounded-full"
                    defaultOpen={isOwnRideShareIntent}
                  />
                </div>


                <div className="flex items-start gap-4 mb-6">
                  <div className="flex flex-col items-center">
                    <div className="w-4 h-4 rounded-full bg-primary" />
                    {stops.length > 0 ? (
                      <>
                        {stops.map((_, idx) => (
                          <div key={idx} className="flex flex-col items-center">
                            <div className="w-0.5 h-8 bg-border my-1" />
                            <div className="w-3 h-3 rounded-full bg-orange-500" />
                          </div>
                        ))}
                        <div className="w-0.5 h-8 bg-border my-1" />
                      </>
                    ) : (
                      <div className="w-0.5 h-16 bg-border my-1" />
                    )}
                    <div className="w-4 h-4 rounded-full bg-accent" />
                  </div>
                  <div className="flex-1">
                    <div className="mb-4">
                      <p className="text-sm text-muted-foreground">Štart</p>
                      <p className="font-display text-lg font-semibold">{ride.origin_address}</p>
                    </div>
                    {stops.map((stop) => (
                      <div key={stop.id} className="mb-4">
                        <p className="text-sm text-orange-500">Zastávka {stop.stop_order}</p>
                        <p className="font-display font-medium">{stop.address}</p>
                      </div>
                    ))}
                    <div>
                      <p className="text-sm text-muted-foreground">Cieľ</p>
                      <p className="font-display text-lg font-semibold">{ride.destination_address}</p>
                    </div>
                  </div>
                </div>

                <div className={`grid ${isAirport && luggageLeft != null ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"} gap-4 pt-4 border-t border-border`}>
                  <div className="text-center">
                    <Calendar className="w-5 h-5 mx-auto text-muted-foreground mb-1" />
                    <p className="font-medium">{formatDbDate(ride.departure_time, 'd. MMMM', { locale: sk })}</p>
                    <p className="text-sm text-muted-foreground">{formatDbDate(ride.departure_time, 'HH:mm')}</p>
                  </div>
                  <div className="text-center">
                    <Users className="w-5 h-5 mx-auto text-muted-foreground mb-1" />
                    <p className="font-medium">{ride.available_seats}</p>
                    <p className="text-sm text-muted-foreground">voľné miesta</p>
                  </div>
                  {isAirport && luggageLeft != null && (
                    <div className="text-center">
                      <p className="font-medium">🧳 {luggageLeft}</p>
                      <p className="text-sm text-muted-foreground">kufrov sa vojde</p>
                    </div>
                  )}
                  <div className="text-center">
                    <span className="text-2xl font-bold text-primary">{ride.price_per_seat}€</span>
                    <p className="text-sm text-muted-foreground">za miesto</p>
                  </div>
                </div>

                {ttlDate && (
                  <div className="mt-4 p-3 rounded-xl bg-muted/50 border border-border flex items-start gap-2 text-xs text-muted-foreground">
                    <Timer className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Jazda sa automaticky zmaže:{' '}
                      <span className="font-medium text-foreground">
                        {formatDbDate(ttlDate.toISOString(), 'd. MMMM HH:mm', { locale: sk })}
                      </span>
                    </span>
                  </div>
                )}
              </article>

            </section>

            {/* Sidebar */}
            <aside className="space-y-6">
              {/* Driver */}
              <article className="p-6 rounded-2xl bg-card border border-border">
                <h2 className="font-display font-semibold mb-4">Vodič</h2>

                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    {ride.driver?.avatar_url ? (
                      <img
                        src={ride.driver.avatar_url}
                        alt={`${driverName} profilová fotka vodiča`}
                        className="w-full h-full rounded-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <span className="text-2xl">{driverName.charAt(0)}</span>
                    )}
                  </div>
                  <div>
                    <p className="font-display font-semibold text-lg">{driverName}<VerifiedDriverBadge profileId={ride.driver_id} /></p>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span>{ride.driver?.rating?.toFixed(1) ?? 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {ride.driver?.bio && <p className="text-sm text-muted-foreground mb-4">{ride.driver.bio}</p>}

                {!isDriver && (ride.status === 'active' || ride.status === 'in_progress') && (
                  <DriverLastKnownLocation key={ride.driver_id} driverId={ride.driver_id} />
                )}

                {!!ride.driver?.spoken_languages?.length && (
                  <div className="flex flex-wrap items-center gap-1.5 text-sm mb-3">
                    <span className="text-muted-foreground">Hovorí:</span>
                    {ride.driver.spoken_languages.map((c) => {
                      const l = SPOKEN_LANGUAGES.find((x) => x.code === c);
                      return l ? (
                        <span key={c} className="px-2 py-0.5 rounded-full bg-muted text-xs">{l.flag} {l.label}</span>
                      ) : null;
                    })}
                  </div>
                )}

                {ride.driver?.car_model && (
                  <div className="flex items-center gap-2 text-sm mb-2">
                    <Car className="w-4 h-4 text-muted-foreground" />
                    <span>
                      {ride.driver.car_color} {ride.driver.car_model}
                    </span>
                  </div>
                )}

                {canSeeDriverContact && driverContact?.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{driverContact.phone}</span>
                  </div>
                )}
              </article>

              {/* Ride Preferences */}
              {ride && (
                <article className="p-6 rounded-2xl bg-card border border-border">
                  <h2 className="font-display font-semibold mb-4">Preferencie jazdy</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { key: 'pets_allowed' as const, label: 'Zvieratá', icon: Dog },
                      { key: 'smoking_allowed' as const, label: 'Fajčenie', icon: Cigarette },
                      { key: 'luggage_allowed' as const, label: 'Batožina', icon: Briefcase },
                      { key: 'music_allowed' as const, label: 'Hudba', icon: Music },
                      { key: 'ac_allowed' as const, label: 'Klimatizácia', icon: Wind },
                      { key: 'food_allowed' as const, label: 'Občerstvenie', icon: Coffee },
                    ].map((pref) => {
                      const allowed = ride[pref.key] ?? (pref.key === 'pets_allowed' || pref.key === 'smoking_allowed' ? false : true);
                      return (
                        <div
                          key={pref.key}
                          className={`flex items-center gap-2 p-2.5 rounded-xl text-sm ${
                            allowed
                              ? 'bg-primary/10 text-primary'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          <pref.icon className="w-4 h-4 shrink-0" />
                          <span className="font-medium">{pref.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </article>
              )}

              {/* Driver panel — pasažieri a správa jazdy */}
              {isDriver && (
                <article className="p-6 rounded-2xl bg-card border border-border">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display font-semibold">Pasažieri</h2>
                    <div className="flex items-center gap-1.5 text-sm font-medium bg-muted px-3 py-1.5 rounded-full">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span>{acceptedPassengers.reduce((n, p) => n + (p.seats_count ?? 1), 0)} cestujúcich · kapacita {ride.total_seats ?? ride.available_seats}</span>
                    </div>
                  </div>

                  {pendingCount > 0 && (
                    <div className="mb-3 p-3 rounded-xl bg-primary/10 text-primary text-sm font-medium">
                      {pendingCount} nová žiadosť{pendingCount > 1 ? 'i' : ''} čaká na schválenie
                    </div>
                  )}

                  {acceptedPassengers.length === 0 ? (
                    <p className="text-sm text-muted-foreground mb-4">
                      Zatiaľ žiadni schválení pasažieri.
                    </p>
                  ) : (
                    <div className="space-y-2 mb-4">
                      {acceptedPassengers.map((p) => (
                        <div key={p.id} className="flex items-start gap-2 p-3 rounded-xl bg-muted/50">
                          <Users className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{p.passenger?.full_name ?? 'Pasažier'}</p>
                            <p className="text-xs font-medium text-primary">Počet miest: {p.seats_count ?? 1}</p>
                            <p className="text-xs text-muted-foreground truncate">{p.pickup_address}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <Button className="w-full" onClick={() => navigate(`/manage-passengers/${ride.id}`)}>
                    Spravovať jazdu a pasažierov
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full mt-2 gap-2 whitespace-normal h-auto min-h-10 py-2"
                    onClick={() => navigate(`/create-ride?returnRide=${ride.id}`)}
                  >
                    <Repeat className="w-4 h-4 shrink-0" />
                    Vytvoriť spiatočnú jazdu
                  </Button>
                  {ride.status === 'active' && (
                    <Button
                      variant="outline"
                      className="w-full mt-2 text-destructive border-destructive/40 hover:bg-destructive/10"
                      onClick={() => navigate(`/my-rides?cancel=${ride.id}`)}
                    >
                      Zrušiť jazdu
                    </Button>
                  )}
                </article>
              )}


              {/* Request */}
              {!isDriver && profile && (
                <article className="p-6 rounded-2xl bg-card border border-border">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display font-semibold">Požiadať o pripojenie</h2>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-foreground bg-muted px-3 py-1.5 rounded-full">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span>{segmentLoading ? "Overujem miesta…" : `${bookingSeats} voľných na úseku`}</span>
                    </div>
                  </div>

                  {!(isRideJoinable(ride) && serverJoinable !== false) ? (
                    <div className="text-center py-6">
                      <p className="font-medium text-muted-foreground">{ride.status === 'cancelled' ? 'Jazda bola zrušená' : 'Jazda už skončila'}</p>
                      <p className="text-sm text-muted-foreground">
                        K tejto jazde sa už nedá pripojiť. Vyhľadajte inú dostupnú jazdu.
                      </p>
                    </div>
                  ) : ride.available_seats <= 0 && !hasRequested ? (
                    <div className="text-center py-6">
                      <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3">
                        <Users className="w-6 h-6 text-destructive" />
                      </div>
                      <p className="font-medium text-destructive">Jazda je plná</p>
                      <p className="text-sm text-muted-foreground">
                        Všetky miesta sú obsadené. Skúste vyhľadať inú jazdu.
                      </p>
                    </div>
                  ) : hasRequested ? (
                    <div className="text-center py-4">
                      <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
                        <MessageCircle className="w-6 h-6 text-green-600" />
                      </div>
                      <p className="font-medium text-green-600">{requestStatusLabel?.title ?? 'Žiadosť odoslaná'}</p>
                      <p className="mt-1 text-sm font-medium">Počet rezervovaných miest: {requestedSeats}</p>
                      <p className="text-sm text-muted-foreground mb-4">{requestStatusLabel?.desc ?? 'Čakajte na odpoveď vodiča'}</p>
                      {(requestStatus === 'pending' || requestStatus === 'accepted' || requestStatus === 'driver_arrived') && (
                        <Button
                          variant="destructive"
                          className="w-full"
                          onClick={() => setCancelOpen(true)}
                        >
                          Zrušiť rezerváciu
                        </Button>
                      )}
                    </div>
                  ) : (
                    <>
                      <BookingSeatSelector count={seatsCount} onChange={setSeatsCount} available={bookingSeats} loading={segmentLoading} />
                      <p className="mb-4 text-xs text-muted-foreground">Poplatok TakeMe: 15 % z cestovného za každé miesto, minimálne 1 € za miesto. Bezplatná rezervácia odpustí poplatok iba za jedno miesto.</p>
                      <div className="mb-4">
                        <Label className="text-primary font-semibold">Kde vás má vodič vyzdvihnúť?</Label>
                        <p className="text-xs text-muted-foreground mb-2">
                          Zadajte vašu presnú adresu, aby vás vodič vedel nájsť
                        </p>
                        <Button
                          variant="secondary"
                          className="w-full mb-2 gap-2"
                          onClick={getPickupFromCurrentLocation}
                          disabled={gettingPickupLocation}
                        >
                          {gettingPickupLocation ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Locate className="w-4 h-4" />
                          )}
                          Použiť moju aktuálnu polohu
                        </Button>
                        <div className="relative">
                          <AddressSearch
                            value={pickup.address}
                            onSelect={(address, lat, lng) => setPickup({ address, lat, lng })}
                            placeholder="alebo zadajte adresu..."
                            className="w-full"
                          />
                        </div>
                        {pickup.address && (
                          <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                            <Locate className="w-3 h-3" />
                            {pickup.address}
                          </p>
                        )}
                      </div>

                      <div className="mb-4">
                        <Label>Miesto vystúpenia <span className="text-muted-foreground font-normal">(voliteľné)</span></Label>
                        <div className="flex gap-2 mt-1">
                          <AddressSearch
                            value={dropoff.address}
                            onSelect={(address, lat, lng) => setDropoff({ address, lat, lng })}
                            placeholder="Kde chcete vystúpiť?"
                            className="flex-1"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Ak nechcete ísť až do cieľa, vyberte kde vystúpite.
                        </p>
                      </div>

                      {isAirport && (
                        <div className="mb-4 p-3 rounded-xl bg-muted/50 border border-border text-sm">
                          <Label htmlFor="luggage-count">🧳 Počet veľkých kufrov</Label>
                          <Input id="luggage-count" type="number" min={0} className="mt-1" value={luggageCount}
                            onChange={(e) => setLuggageCount(e.target.value ? Math.max(0, parseInt(e.target.value)) : 0)} />
                          {luggageLeft != null && (
                            <p className={`mt-1 text-xs ${luggageTooMany ? 'text-destructive' : 'text-muted-foreground'}`}>
                              {luggageTooMany ? `Do auta sa vojde najviac ${luggageLeft} kufrov. Uberte batožinu alebo sa dohodnite s vodičom.` : `Vodič má v aute miesto pre ${luggageLeft} kufrov.`}
                            </p>
                          )}
                        </div>
                      )}

                      <Textarea
                        placeholder="Správa pre vodiča (voliteľné)"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="mb-4"
                        rows={3}
                      />

                      {priceEstimate && (dropoff.lat || (Number(pickup.lat) === Number(ride.origin_lat) && Number(pickup.lng) === Number(ride.origin_lng))) && (
                        <div className="mb-3 p-3 rounded-xl bg-primary/5 border border-primary/20 text-sm">
                          {priceEstimate.proportional && priceEstimate.ratio < 0.999 && (
                            <>
                              <div className="flex justify-between items-baseline">
                                <span className="text-muted-foreground">Vaša časť trasy</span>
                                <span className="font-medium tabular-nums">
                                  {priceEstimate.segmentKm.toFixed(1)} km z {priceEstimate.totalKm.toFixed(1)} km
                                </span>
                              </div>
                              <div className="flex justify-between items-baseline mt-1">
                                <span className="text-muted-foreground">Plná cena vodiča</span>
                                <span className="line-through text-muted-foreground tabular-nums">{Number(ride.price_per_seat).toFixed(2)} €</span>
                              </div>
                            </>
                          )}
                          <div className="flex justify-between items-baseline mt-1">
                            <span className="text-muted-foreground">V hotovosti vodičovi · {seatsCount} miest</span>
                            <span className="tabular-nums">{priceEstimate.cashToDriver.toFixed(2)} €</span>
                          </div>
                          {benefit?.member && (
                            <div className="mt-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-700 dark:text-emerald-300">
                              Táto jazda je zdarma — hradí ju {benefit.company_name}.
                              {' '}Zostáva {benefit.remaining_rides} jázd a {Number(benefit.remaining_amount ?? 0).toFixed(2)} € na tento mesiac
                              {benefit.workdays_only ? ', platí v pracovné dni' : ''}.
                            </div>
                          )}
                          {!benefit?.member && freeCredits > 0 && (
                            <div className="mt-2 rounded-xl bg-primary/10 border border-primary/20 p-3 text-xs">
                              🎁 Poplatok za jedno miesto je zdarma.{seatsCount > 1 ? ` Za ostatných ${seatsCount - 1} miest zaplatíš ${priceEstimate.bookingFee.toFixed(2)} € online.` : ' Rezervačný poplatok neplatíš.'}
                            </div>
                          )}
                          {isPaymentsEnabled() && !benefit?.member && priceEstimate.bookingFee > 0 && (
                            <>
                              <div className="flex justify-between items-baseline mt-1">
                                <span className="text-muted-foreground">
                                  Poplatok TakeMe za {seatsCount - (freeCredits > 0 ? 1 : 0)} miest
                                </span>
                                <span className="tabular-nums">{priceEstimate.bookingFee.toFixed(2)} €</span>
                              </div>
                              <div className="flex justify-between items-baseline mt-1 pt-2 border-t border-primary/20">
                                <span className="font-semibold">Zaplatíte teraz online</span>
                                <span className="font-bold text-primary tabular-nums">{priceEstimate.amount.toFixed(2)} €</span>
                              </div>
                              <p className="text-xs text-muted-foreground mt-2">
                                Cenu jazdy {priceEstimate.cashToDriver.toFixed(2)} € zaplatíte vodičovi v hotovosti v aute.
                                Ak vodič jazdu zruší alebo vás nenaberie, poplatok vám vrátime v plnej výške.
                              </p>
                            </>
                          )}
                        </div>
                      )}


                      {pickup.lat && !dropoff.lat && (Number(pickup.lat) !== Number(ride.origin_lat) || Number(pickup.lng) !== Number(ride.origin_lng)) && (
                        <div className="mb-3 p-3 rounded-xl bg-muted border border-border text-sm">
                          <div className="flex items-start gap-2">
                            <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                            <div>
                              <p className="text-muted-foreground">
                                Cena sa odvíja od miesta výstupenia. Vyberte kde chcete vystúpiť, aby sa zobrazila presná suma.
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Ak pôjdete celú trasu až do cieľa, za {seatsCount} miest vodičovi zaplatíte v hotovosti <span className="font-medium text-foreground">{(Number(ride.price_per_seat) * seatsCount).toFixed(2)} €</span>.
                              </p>

                            </div>
                          </div>
                        </div>
                      )}

                      {!pickup.lat && (
                        <p className="text-xs text-muted-foreground text-center mb-3">
                          Cena sa zobrazí po výbere miesta nastúpenia.
                        </p>
                      )}

                      {(!routeCheck.pickupOk || !routeCheck.dropoffOk) && (
                        <div className="mb-3 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                          {!routeCheck.pickupOk && (
                            <p>
                              <strong>Miesto nastúpenia je mimo trasy vodiča.</strong> Vodič ide po inej trase – vyberte miesto do {routeCheck.thresholdKm} km od jeho trasy.
                            </p>
                          )}
                          {!routeCheck.dropoffOk && (
                            <p className={!routeCheck.pickupOk ? 'mt-2' : ''}>
                              <strong>Miesto vystúpenia je mimo trasy vodiča.</strong> Vyberte miesto do {routeCheck.thresholdKm} km od jeho trasy.
                            </p>
                          )}
                        </div>
                      )}

                      <Button
                        variant="hero"
                        className="w-full"
                        onClick={handleRequest}
                        disabled={
                          requesting ||
                          pickupProgress.passed || pickupProgress.checking || pickupProgress.failed ||
                          !Number.isSafeInteger(seatsCount) || seatsCount < 1 || bookingSeats < seatsCount || segmentLoading ||
                          luggageTooMany ||
                          !pickup.lat ||
                          !routeCheck.pickupOk ||
                          !routeCheck.dropoffOk
                        }
                      >
                        {requesting
                          ? 'Odosielanie...'
                          : benefit?.member ? 'Rezervovať cez firmu'
                          : freeCredits > 0 && !benefit?.member && seatsCount === 1 ? 'Rezervovať zdarma'
                          : pickup.lat && (dropoff.lat || (Number(pickup.lat) === Number(ride.origin_lat) && Number(pickup.lng) === Number(ride.origin_lng)))
                            ? `Rezervovať za ${priceEstimate?.bookingFee?.toFixed(2)} €`
                            : 'Rezervovať'}

                      </Button>
                      {pickupProgress.passed && <p className="mt-2 text-sm text-destructive" role="alert">Vodič podľa poslednej uloženej polohy už prešiel vaše miesto nastúpenia. Vyberte miesto ďalej po trase.</p>}
                      {pickupProgress.failed && <p className="mt-2 text-sm text-destructive" role="alert">Miesto nastúpenia sa nepodarilo overiť. Skúste ho vybrať znova.</p>}
                    </>
                  )}
                </article>
              )}

              {!profile && (
                <article className="p-6 rounded-2xl bg-card border border-border text-center">
                  <p className="text-muted-foreground mb-4">Pre pripojenie k jazde sa prihláste</p>
                  <Button onClick={() => navigate('/auth')} className="w-full">
                    Prihlásiť sa
                  </Button>
                </article>
              )}
            </aside>

            {/* Mapa s trasou — na samom konci, pod dôležitými informáciami */}
            <div className="lg:col-span-3">
              <Map markers={[...markers, ...gasStations]} waypoints={waypoints} route={savedRoadRoute ?? undefined} showRoute={!savedRoadRoute} className="h-[400px]" />
            </div>
          </div>
        </motion.div>
      </main>

      <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Zaplatiť rezervačný poplatok</DialogTitle>
          </DialogHeader>
          {showCheckout && ride && (
            <RidePaymentCheckout
              key={`${ride.id}-${seatsCount}-${freeCredits > 0}`}
              rideId={ride.id}
              seatsCount={seatsCount}
              useFreeCredit={freeCredits > 0 && !benefit?.member}
              pickup={pickup}
              dropoff={dropoff}
              message={bookingMessage}
              returnUrl={`${window.location.origin}/ride/${ride.id}?checkout=success&session_id={CHECKOUT_SESSION_ID}`}
            />
          )}
        </DialogContent>
      </Dialog>
      <CancellationDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        onConfirm={handleCancelRequest}
        loading={cancelling}
        type="request"
      />
    </div>
  );
};

export default RideDetail;
