import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

/** Tracking is independent of whether another passenger can still book a seat. RLS remains authoritative. */
export function useLiveMapRides<T>() {
  const queryClient = useQueryClient();
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let subscribed = false;
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        void queryClient.invalidateQueries({ queryKey: ['live-map-rides'] });
      }, 150);
    };
    // Completed rows are no longer readable by unrelated passengers. Listen
    // for a private data-free bell instead of relying on their row update.
    const channel = supabase.channel('live-map-rides', { config: { private: true } })
      .on('broadcast', { event: 'changed' }, refresh)
      .subscribe(status => {
        if (status !== 'SUBSCRIBED') return;
        const state = queryClient.getQueryState(['live-map-rides']);
        if (subscribed || (state?.fetchStatus !== 'fetching' && Date.now() - (state?.dataUpdatedAt ?? 0) > 10_000)) refresh();
        subscribed = true;
      });
    const visible = () => { if (document.visibilityState === 'visible') refresh(); };
    window.addEventListener('online', refresh);
    document.addEventListener('visibilitychange', visible);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('online', refresh);
      document.removeEventListener('visibilitychange', visible);
      void supabase.removeChannel(channel);
    };
  }, [queryClient]);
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