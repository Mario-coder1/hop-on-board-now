import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import OfferWishRide from './OfferWishRide';

const mocks = vi.hoisted(() => ({ rows: [] as any[], rpc: vi.fn(), eq: vi.fn(), eligible: vi.fn() }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock('@/lib/geocodeCity', () => ({ geocodeCity: async (q: string) => q === 'Trnava' ? [17.58, 48.37] : [18.74, 49.22] }));
vi.mock('@/lib/rideDiscovery', () => ({ joinableRidesFilter: () => 'joinable', filterJoinableRides: mocks.eligible }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  channel: () => { const channel: any = { on: () => channel, subscribe: () => channel }; return channel; }, removeChannel: vi.fn(),
  rpc: mocks.rpc, from: () => {
    const query: any = { select: () => query, eq: (...args: unknown[]) => { mocks.eq(...args); return query; }, or: () => query,
      gte: () => query, lt: () => query, order: () => query, then: (resolve: any) => Promise.resolve({ data: mocks.rows, error: null }).then(resolve) };
    return query;
  },
} }));
const wish = { id: 'wish', origin_text: 'Trnava', destination_text: 'Žilina', travel_date: '2026-12-20', seats: 2 };
const ride = { id: 'existing', origin_address: 'Bratislava', destination_address: 'Žilina', origin_lat: 48, origin_lng: 17,
  destination_lat: 49.22, destination_lng: 18.74, departure_time: '2026-12-20T10:00:00Z',
  route_polyline: JSON.stringify([[17,48],[17.58,48.37],[18.2,48.9],[18.74,49.22]]) };
const open = () => {
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>
    <OfferWishRide wish={wish} profileId="driver" />
  </MemoryRouter></QueryClientProvider>);
  fireEvent.click(screen.getByRole('button', { name: 'Ponúknuť jazdu' }));
};
afterEach(cleanup);
beforeEach(() => { vi.clearAllMocks(); mocks.rows = [ride]; mocks.rpc.mockResolvedValue({ error: null }); mocks.eligible.mockImplementation(async (r: any[]) => r); });
describe('existing ride wish offers', () => {
  it('offers a shorter passed-through segment using the existing ride ID without creating or changing a ride', async () => {
    open();
    fireEvent.click(await screen.findByRole('button', { name: 'Ponúknuť túto jazdu' }));
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith('offer_ride_for_wish', { _wish_id: 'wish', _ride_id: 'existing' }));
    expect(mocks.eq).toHaveBeenCalledWith('driver_id', 'driver');
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
  });
  it('excludes rides on a different Slovak date', async () => {
    mocks.rows = [{ ...ride, departure_time: '2026-12-19T10:00:00Z' }];
    open();
    await screen.findByText('Na tento deň nemáš dostupnú jazdu.');
    expect(screen.queryByRole('button', { name: 'Ponúknuť túto jazdu' })).toBeNull();
  });
  it('does not offer rides excluded by authoritative joinability', async () => {
    mocks.eligible.mockResolvedValue([]); open();
    await screen.findByText('Na tento deň nemáš dostupnú jazdu.');
    expect(screen.queryByRole('button', { name: 'Ponúknuť túto jazdu' })).toBeNull();
  });
  it('lets the driver inspect other existing rides if automatic route matching fails', async () => {
    mocks.rows = [{ ...ride, route_polyline: null }]; open();
    fireEvent.click(await screen.findByRole('button', { name: 'Zobraziť aj ostatné moje jazdy v tento deň' }));
    await screen.findByRole('button', { name: 'Ponúknuť túto jazdu' });
    expect(screen.getByText('Over, či vieš cestujúceho vziať na požadovanom úseku.')).toBeInTheDocument();
  });
});