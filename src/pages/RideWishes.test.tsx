import { cleanup, render, screen, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import RideWishes from './RideWishes';

const mocks = vi.hoisted(() => ({ rows: [] as any[], eq: vi.fn(), changed: null as null | (() => void), remove: vi.fn() }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ profile: { id: 'passenger' } }) }));
vi.mock('@/components/Navigation', () => ({ default: () => null }));
vi.mock('@/components/SEO', () => ({ default: () => null }));
vi.mock('@/components/OfferWishRide', () => ({ default: () => null }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  channel: () => { const c: any = { on: (_: string, __: any, fn: () => void) => { mocks.changed = fn; return c; }, subscribe: () => c }; return c; },
  removeChannel: mocks.remove,
  from: () => { const q: any = { select: () => q, eq: (...args: any[]) => { mocks.eq(...args); return q; },
    gte: () => q, order: () => q, limit: async () => ({ data: mocks.rows, error: null }) }; return q; },
} }));
const wish = { id: 'wish', passenger_id: 'passenger', origin_text: 'Trnava', destination_text: 'Žilina', travel_date: '2026-12-20', seats: 1, active: true };
beforeEach(() => { vi.clearAllMocks(); mocks.rows = [wish]; });
afterEach(cleanup);
describe('boarding wish list updates', () => {
  it('removes the closed wish on the server doorbell without navigating or refreshing the page', async () => {
    render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><RideWishes /></QueryClientProvider>);
    await screen.findByText('Trnava → Žilina');
    expect(mocks.eq).toHaveBeenCalledWith('active', true);
    mocks.rows = [{ ...wish, id: 'other-day', origin_text: 'Nitra', destination_text: 'Košice', travel_date: '2026-12-21' }];
    act(() => mocks.changed?.());
    await screen.findByText('Nitra → Košice');
    await waitFor(() => expect(screen.queryByText('Trnava → Žilina')).toBeNull());
  });
});