import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

/** Tracking is independent of whether another passenger can still book a seat. RLS remains authoritative. */
export function useLiveMapRides<T>() {
  return useQuery({
    queryKey: ['live-map-rides'],
    queryFn: async (): Promise<T[]> => {
      const { data, error } = await supabase.from('rides')
        .select('*, driver:public_profiles!rides_driver_id_fkey(full_name, rating, avatar_url, car_model, car_color, spoken_languages)')
        .or(`status.eq.in_progress,and(status.eq.active,departure_time.lte.${new Date().toISOString()},departure_time.gte.${new Date(Date.now() - 24 * 3600000).toISOString()})`)
        .order('departure_time', { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as T[];
    },
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
}