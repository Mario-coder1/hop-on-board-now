import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface LiveDriverLocation {
  lat: number;
  lng: number;
  heading: number | null;
  speed: number | null;
  updated_at: string;
}

type RideDriverRef = { driver_id: string; status: string };
type LocationRow = Omit<LiveDriverLocation, 'updated_at'> & { updated_at?: string | null };

const broadcastTopic = (profileId: string) => `driver-loc:${profileId}`;

function normalizeLocation(row: Partial<LocationRow>): Omit<LiveDriverLocation, 'updated_at'> & { updated_at?: string } | null {
  const lat = Number(row.lat);
  const lng = Number(row.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return {
    lat,
    lng,
    heading: row.heading == null ? null : Number(row.heading),
    speed: row.speed == null ? null : Number(row.speed),
    updated_at: row.updated_at ?? undefined,
  };
}

/** Live positions for drivers on ongoing rides; discovery may also include upcoming rides. */
export function useLiveRideLocations(rides: RideDriverRef[], includeActive = false) {
  const driverIds = useMemo(() => Array.from(new Set(
    rides.filter(ride => (ride.status === 'in_progress' || (includeActive && ride.status === 'active')) && ride.driver_id).map(ride => ride.driver_id),
  )).sort(), [rides, includeActive]);
  const driverKey = driverIds.join(',');
  const [locations, setLocations] = useState<Record<string, LiveDriverLocation>>({});

  useEffect(() => {
    setLocations({});
    if (!driverKey) return;

    let cancelled = false;
    const ids = driverKey.split(',');

    const updateLocation = (profileId: string, row: Partial<LocationRow>) => {
      if (cancelled || !ids.includes(profileId)) return;
      const normalized = normalizeLocation(row);
      if (!normalized) return;
      const next: LiveDriverLocation = {
        ...normalized,
        updated_at: normalized.updated_at ?? new Date().toISOString(),
      };
      setLocations(previous => {
        const current = previous[profileId];
        if (current) {
          const currentTime = Date.parse(current.updated_at);
          const nextTime = Date.parse(next.updated_at);
          if (Number.isFinite(currentTime) && Number.isFinite(nextTime) && nextTime < currentTime) return previous;
        }
        return { ...previous, [profileId]: next };
      });
    };

    const refresh = () => {
      void supabase
        .from('user_locations')
        .select('profile_id, lat, lng, heading, speed, updated_at')
        .in('profile_id', ids)
        .then(({ data, error }) => {
          if (cancelled || error || !data) return;
          data.forEach(row => updateLocation(row.profile_id, row));
        });
    };
    refresh();
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    window.addEventListener('online', refresh);
    document.addEventListener('visibilitychange', onVisible);

    const channels = ids.flatMap(profileId => {
      const broadcast = supabase
        .channel(broadcastTopic(profileId), { config: { broadcast: { self: false } } })
        .on('broadcast', { event: 'loc' }, message => updateLocation(profileId, message.payload))
        .subscribe(status => { if (status === 'SUBSCRIBED') refresh(); });
      const database = supabase
        .channel(`live-ride-location-${profileId}-${Math.random().toString(36).slice(2, 8)}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'user_locations', filter: `profile_id=eq.${profileId}` }, payload => updateLocation(profileId, payload.new))
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'user_locations', filter: `profile_id=eq.${profileId}` }, payload => updateLocation(profileId, payload.new))
        .subscribe();
      return [broadcast, database];
    });

    return () => {
      cancelled = true;
      window.removeEventListener('online', refresh);
      document.removeEventListener('visibilitychange', onVisible);
      channels.forEach(channel => { void supabase.removeChannel(channel); });
    };
  }, [driverKey]);

  return locations;
}
