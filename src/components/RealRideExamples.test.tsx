import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import RealRideExamples from './RealRideExamples';

const mocks = vi.hoisted(() => ({ authenticated: false, viewer: { id: 'viewer' }, request: vi.fn(), eligibility: vi.fn() }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: mocks.authenticated ? mocks.viewer : null }) }));
vi.mock('@/hooks/useRidesRealtime', () => ({ useRidesRealtime: vi.fn() }));
vi.mock('@/lib/rideDiscovery', () => ({
  DISCOVERABLE_RIDE_STATUSES: ['active', 'in_progress'],
  joinableRidesFilter: () => 'shared-filter',
  filterJoinableRides: mocks.eligibility,
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => {
  const query = {
    select: () => query, in: () => query, or: () => query,
    neq: () => query, gt: () => query, order: () => query, limit: mocks.request,
  };
  return query;
} } }));

const ride = (id: string) => ({
  id, origin_address: 'Nitra', destination_address: 'Prievidza',
  departure_time: '2026-12-07T15:00:00Z', price_per_seat: 5, driver: null,
});
const open = () => render(<MemoryRouter><RealRideExamples /></MemoryRouter>);

afterEach(cleanup);
beforeEach(() => { vi.clearAllMocks(); mocks.authenticated = false; });

describe('real ride examples', () => {
  it('does not query protected ride data for signed-out visitors', () => {
    open();
    expect(mocks.request).not.toHaveBeenCalled();
    expect(mocks.eligibility).not.toHaveBeenCalled();
  });

  it('links only rides returned by the shared eligibility check', async () => {
    mocks.authenticated = true;
    mocks.request.mockResolvedValue({ data: [ride('joinable'), ride('ended')], error: null });
    mocks.eligibility.mockResolvedValue([ride('joinable')]);
    open();
    await waitFor(() => expect(mocks.eligibility).toHaveBeenCalledWith([ride('joinable'), ride('ended')]));
    const link = await screen.findByRole('link', { name: 'Pozrieť jazdu' });
    expect(link.getAttribute('href')).toBe('/ride/joinable');
    expect(screen.getAllByRole('link').some(item => item.getAttribute('href') === '/ride/ended')).toBe(false);
  });

  it('can retry a failed request and read the returned ride', async () => {
    mocks.authenticated = true;
    mocks.request.mockResolvedValueOnce({ data: null, error: { message: 'unavailable' } })
      .mockResolvedValueOnce({ data: [ride('retry-result')], error: null });
    mocks.eligibility.mockResolvedValue([ride('retry-result')]);
    open();
    fireEvent.click(await screen.findByRole('button', { name: 'Skúsiť znova' }));
    expect((await screen.findByRole('link', { name: 'Pozrieť jazdu' })).getAttribute('href')).toBe('/ride/retry-result');
    expect(mocks.request).toHaveBeenCalledTimes(2);
  });
});