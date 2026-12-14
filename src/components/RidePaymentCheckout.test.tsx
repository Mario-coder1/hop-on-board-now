import { useEffect } from 'react';
import { cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RidePaymentCheckout } from './RidePaymentCheckout';

const mocks = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock('@/lib/stripe', () => ({ getStripe: () => null, getStripeEnvironment: () => 'sandbox', isPaymentsEnabled: () => true }));
vi.mock('@stripe/react-stripe-js', () => ({
  EmbeddedCheckout: () => null,
  EmbeddedCheckoutProvider: ({ options }: { options: { fetchClientSecret: () => Promise<string> } }) => {
    useEffect(() => { void options.fetchClientSecret(); }, [options.fetchClientSecret]);
    return null;
  },
}));
beforeEach(() => { mocks.invoke.mockReset().mockResolvedValue({ data: { clientSecret: 'test-only' } }); });
afterEach(cleanup);
const props = { rideId: 'test-ride', pickup: { address: 'Nástup', lat: 48, lng: 17 },
  dropoff: { address: 'Výstup', lat: 48, lng: 18 }, returnUrl: 'http://localhost:8080/ride/test-ride' };

describe('Group checkout', () => {
  it('passes the whole party and only a single-seat discount request to payment', async () => {
    render(<RidePaymentCheckout {...props} seatsCount={3} useFreeCredit />);
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledWith('create-ride-payment', {
      body: expect.objectContaining({ seats_count: 3, use_free_credit: true, pickup_lat: 48, dropoff_lng: 18 }),
    }));
  });
  it('defaults older callers to one seat without a discount', async () => {
    render(<RidePaymentCheckout {...props} />);
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledWith('create-ride-payment', {
      body: expect.objectContaining({ seats_count: 1, use_free_credit: false }),
    }));
  });
  it('requests a fresh payment session if the selected quantity changes', async () => {
    const { rerender } = render(<RidePaymentCheckout {...props} seatsCount={2} />);
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledTimes(1));
    rerender(<RidePaymentCheckout {...props} seatsCount={3} />);
    await waitFor(() => expect(mocks.invoke).toHaveBeenLastCalledWith('create-ride-payment', {
      body: expect.objectContaining({ seats_count: 3 }),
    }));
    expect(mocks.invoke).toHaveBeenCalledTimes(2);
  });
});