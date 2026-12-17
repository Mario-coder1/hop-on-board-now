import { useCallback, useEffect, useState } from 'react';
import type { LngLat } from '@/lib/routeProximity';

export type ViewerLocationStatus = 'idle' | 'loading' | 'ready' | 'denied' | 'unavailable';

/** The viewer's own position, used only in the browser to filter the map; it is never saved or sent. */
export function useViewerLocation() {
  const [position, setPosition] = useState<LngLat | null>(null);
  const [status, setStatus] = useState<ViewerLocationStatus>('idle');

  const request = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) { setStatus('unavailable'); return; }
    setStatus('loading');
    navigator.geolocation.getCurrentPosition(
      pos => { setPosition([pos.coords.longitude, pos.coords.latitude]); setStatus('ready'); },
      err => setStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable'),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 120000 },
    );
  }, []);

  // Ask automatically only when the person already allowed location; otherwise wait for their tap.
  useEffect(() => {
    let cancelled = false;
    navigator.permissions?.query({ name: 'geolocation' as PermissionName })
      .then(result => { if (!cancelled && result.state === 'granted') request(); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [request]);

  return { position, status, request };
}
