import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Car } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { geocodeCity } from '@/lib/geocodeCity';
import { filterJoinableRides, joinableRidesFilter } from '@/lib/rideDiscovery';
import { searchSegment } from '@/lib/segmentSearch';
import { useToast } from '@/hooks/use-toast';

type Wish = { id: string; origin_text: string; destination_text: string; travel_date: string; seats: number };
const rideDay = (date: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Bratislava', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(date));

export default function OfferWishRide({ wish, profileId }: { wish: Wish; profileId: string }) {
  const [open, setOpen] = useState(false);
  const [showOthers, setShowOthers] = useState(false);
  const [sent, setSent] = useState(false);
  const { toast } = useToast();
  const client = useQueryClient();
  const queryKey = ['wish-offer-rides', profileId, wish.id, wish.travel_date, wish.origin_text, wish.destination_text];
  const rides = useQuery({
    queryKey, enabled: open,
    queryFn: async () => {
      // Broad UTC bounds cover both summer and winter Slovak local dates.
      const next = new Date(`${wish.travel_date}T00:00:00Z`);
      next.setUTCDate(next.getUTCDate() + 1);
      const { data, error } = await supabase.from('rides')
        .select('id, origin_address, destination_address, origin_lat, origin_lng, destination_lat, destination_lng, departure_time, route_polyline, live_route_polyline, max_detour_km, ride_stops(address,lat,lng,stop_order)')
        .eq('driver_id', profileId).or(joinableRidesFilter())
        .gte('departure_time', `${wish.travel_date}T00:00:00+02:00`)
        .lt('departure_time', next.toISOString()).order('departure_time').order('id');
      if (error) throw error;
      const sameDay = await filterJoinableRides((data ?? []).filter(r => rideDay(r.departure_time) === wish.travel_date));
      const [from, to] = await Promise.all([geocodeCity(wish.origin_text), geocodeCity(wish.destination_text)]);
      return sameDay.map(ride => ({ ...ride, matches: !!searchSegment(ride, wish.origin_text, wish.destination_text, { from, to }) }));
    },
  });
  useEffect(() => {
    if (!open) return;
    const channel = supabase.channel(`wish-offer-${wish.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rides', filter: `driver_id=eq.${profileId}` },
        () => void client.invalidateQueries({ queryKey: ['wish-offer-rides', profileId, wish.id] }))
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [open, client, profileId, wish.id]);
  const offer = useMutation({
    mutationFn: async (rideId: string) => {
      const { error } = await supabase.rpc('offer_ride_for_wish', { _wish_id: wish.id, _ride_id: rideId });
      if (error) throw error;
    },
    onSuccess: () => {
      setSent(true); setOpen(false);
      toast({ title: 'Jazda ponúknutá', description: 'Cestujúci dostane odkaz na tvoju existujúcu jazdu a môže si rezervovať svoj úsek.' });
    },
    onError: () => toast({ title: 'Ponuku sa nepodarilo odoslať', description: 'Skús to znova.', variant: 'destructive' }),
  });
  const matching = (rides.data ?? []).filter(r => r.matches);
  const others = (rides.data ?? []).filter(r => !r.matches);
  const visible = [...matching, ...(showOthers ? others : [])];
  return <>
    <Button size="sm" variant="outline" className="shrink-0" onClick={() => setOpen(true)}>
      <Car className="w-4 h-4 mr-1" />{sent ? 'Ponúknuť inú jazdu' : 'Ponúknuť jazdu'}
    </Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ponúknuť existujúcu jazdu</DialogTitle>
          <DialogDescription>{wish.origin_text} → {wish.destination_text} · {new Date(`${wish.travel_date}T12:00:00`).toLocaleDateString('sk-SK')} · {wish.seats} miest. Nemusíš vytvárať novú jazdu pre kratší úsek.</DialogDescription>
        </DialogHeader>
        {rides.isPending && <p role="status">Načítavam tvoje jazdy…</p>}
        {rides.isError && <div><p role="alert">Tvoje jazdy sa nepodarilo načítať.</p><Button variant="outline" onClick={() => void rides.refetch()}>Skúsiť znova</Button></div>}
        {rides.isSuccess && <>
          {matching.length === 0 && <p className="text-sm text-muted-foreground">Nenašli sme automatickú zhodu s požadovaným úsekom.</p>}
          {visible.map(ride => <div key={ride.id} className="rounded-xl border p-4 space-y-2">
            <p className="font-medium break-words">{ride.origin_address} → {ride.destination_address}</p>
            <p className="text-sm text-muted-foreground">Odchod {new Date(ride.departure_time).toLocaleTimeString('sk-SK', { timeZone: 'Europe/Bratislava', hour: '2-digit', minute: '2-digit' })}</p>
            <p className="text-sm">{ride.matches ? 'Tvoja jazda zahŕňa požadovaný úsek.' : 'Over, či vieš cestujúceho vziať na požadovanom úseku.'}</p>
            <Button className="w-full" disabled={offer.isPending} onClick={() => offer.mutate(ride.id)}>Ponúknuť túto jazdu</Button>
          </div>)}
          {others.length > 0 && !showOthers && <Button variant="outline" onClick={() => setShowOthers(true)}>Zobraziť aj ostatné moje jazdy v tento deň</Button>}
          {(rides.data?.length ?? 0) === 0 && <p className="text-sm">Na tento deň nemáš dostupnú jazdu.</p>}
          <p className="text-xs text-muted-foreground">Ponuka ešte nerezervuje miesta. Dostupnosť pre počet cestujúcich a presný nástup/výstup sa overia pri rezervácii. Tvoja trasa sa nemení.</p>
          <Button variant="ghost" asChild><Link to={`/create-ride?wish=${wish.id}`}>Vytvoriť novú jazdu namiesto existujúcej</Link></Button>
        </>}
      </DialogContent>
    </Dialog>
  </>;
}