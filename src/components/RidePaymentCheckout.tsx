import { useCallback } from "react";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { getStripe, getStripeEnvironment, isPaymentsEnabled } from "@/lib/stripe";
import { supabase } from "@/integrations/supabase/client";

interface RidePaymentCheckoutProps {
  rideId: string;
  seatsCount?: number;
  useFreeCredit?: boolean;
  pickup: { address: string; lat: number; lng: number };
  dropoff: { address?: string; lat?: number; lng?: number };
  message?: string;
  returnUrl: string;
}

export function RidePaymentCheckout({
  rideId, pickup, dropoff, message, returnUrl, seatsCount = 1, useFreeCredit = false,
}: RidePaymentCheckoutProps) {
  const fetchClientSecret = useCallback(async (): Promise<string> => {
    const { data, error } = await supabase.functions.invoke("create-ride-payment", {
      body: {
        ride_id: rideId,
        seats_count: seatsCount,
        use_free_credit: useFreeCredit,
        pickup_address: pickup.address,
        pickup_lat: pickup.lat,
        pickup_lng: pickup.lng,
        dropoff_address: dropoff.address || null,
        dropoff_lat: dropoff.lat ?? null,
        dropoff_lng: dropoff.lng ?? null,
        message: message || null,
        environment: getStripeEnvironment(),
        return_url: returnUrl,
      },
    });
    if (error || !data?.clientSecret) {
      throw new Error(error?.message || data?.error || "Nepodarilo sa vytvoriť platobnú reláciu");
    }
    return data.clientSecret;
  }, [rideId, pickup, dropoff, message, returnUrl, seatsCount, useFreeCredit]);

  if (!isPaymentsEnabled()) {
    return null;
  }

  return (
    <div id="ride-checkout">
      <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret }}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
