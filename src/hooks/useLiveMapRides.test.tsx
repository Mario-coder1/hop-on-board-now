import React from 'react';
import { renderHook, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useLiveMapRides } from './useLiveMapRides';

const mocks = vi.hoisted(() => ({ eq: vi.fn(), order: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({ eq: mocks.eq }) }) } }));
afterEach(cleanup);
const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>;

describe('live map rides', () => {
  it('keeps a full ongoing ride even when its departure is outside the booking window', async () => {
    const ride = { id: 'full-live', status: 'in_progress', available_seats: 0, departure_time: '2026-01-01T00:00:00Z', category: 'airport' };
    mocks.eq.mockReturnValue({ order: mocks.order });
    mocks.order.mockResolvedValue({ data: [ride], error: null });
    const { result } = renderHook(() => useLiveMapRides(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mocks.eq).toHaveBeenCalledWith('status', 'in_progress');
    expect(result.current.data).toEqual([ride]);
  });

  it('reports failed loading instead of claiming no ride is ongoing', async () => {
    mocks.eq.mockReturnValue({ order: mocks.order });
    mocks.order.mockResolvedValue({ data: null, error: new Error('offline') });
    const { result } = renderHook(() => useLiveMapRides(), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.data).toBeUndefined();
  });
});