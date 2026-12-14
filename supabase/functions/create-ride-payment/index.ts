// Creates a Stripe Embedded Checkout session for a ride request.
// Flow: passenger fills pickup/dropoff -> calls this -> pays in Stripe form
// -> on transaction.completed the webhook inserts the ride_request row.
import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient, corsHeaders } from "../_shared/stripe.ts";
import { isRideOpenForBooking } from "../_shared/rideBooking.ts";
import { bookingSeatCount, groupBookingTotals } from '../_shared/groupBooking.ts';

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  try {
    const body = await req.json();
    const {
      ride_id, pickup_address, pickup_lat, pickup_lng,
      dropoff_address, dropoff_lat, dropoff_lng,
      message, environment, return_url,
    } = body;
    let seatsCount: number;
    try { seatsCount = bookingSeatCount(body.seats_count === undefined ? 1 : body.seats_count); }
    catch (e) { return new Response(JSON.stringify({ error: (e as Error).message }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }); }

    if (!ride_id || !pickup_address || pickup_lat == null || pickup_lng == null) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (environment !== "sandbox" && environment !== "live") {
      return new Response(JSON.stringify({ error: "Invalid environment" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const env: StripeEnv = environment;

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: userData, error: userErr } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch profile + ride to compute price
    const { data: profile } = await supabase
      .from("profiles").select("id, full_name").eq("user_id", userData.user.id).single();
    if (!profile) {
      return new Response(JSON.stringify({ error: "Profile not found" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: ride } = await supabase
      .from("rides").select("id, price_per_seat, available_seats, status, departure_time, origin_address, destination_address, driver_id, origin_lat, origin_lng, destination_lat, destination_lng, route_polyline, university_id")
      .eq("id", ride_id).single();
    if (!ride) {
      return new Response(JSON.stringify({ error: "Ride not found" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (ride.driver_id === profile.id) {
      return new Response(JSON.stringify({ error: "Nemôžete rezervovať vlastnú jazdu" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (ride.university_id) {
      const { data: mem } = await supabase.from("university_memberships")
        .select("id").eq("profile_id", profile.id).eq("university_id", ride.university_id).maybeSingle();
      if (!mem) {
        return new Response(JSON.stringify({ error: "Jazda nie je dostupná" }), {
          status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }
    const { data: joinable } = await supabase.rpc("is_ride_joinable", { _ride_id: ride_id });
    if (!isRideOpenForBooking(ride) || joinable !== true) {
      return new Response(JSON.stringify({ error: "Jazda nie je dostupná" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: segmentSeats, error: seatError } = await supabase.rpc('get_ride_segment_seats', {
      _ride_id: ride_id, _pickup_lat: Number(pickup_lat), _pickup_lng: Number(pickup_lng),
      _dropoff_lat: dropoff_lat == null ? null : Number(dropoff_lat), _dropoff_lng: dropoff_lng == null ? null : Number(dropoff_lng),
    });
    if (seatError || Number(segmentSeats) < seatsCount) return new Response(JSON.stringify({ error: 'Na zvolenom úseku nie je dostatok voľných miest pre všetkých cestujúcich' }), {
      status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

    // Already requested?
    const { data: pickupPassed, error: progressError } = await supabase.rpc('is_pickup_passed', {
      _ride_id: ride_id, _pickup_lat: Number(pickup_lat), _pickup_lng: Number(pickup_lng),
    });
    if (progressError) throw new Error('Nepodarilo sa overiť miesto nastúpenia');
    if (pickupPassed) {
      return new Response(JSON.stringify({ error: 'Vodič podľa poslednej uloženej polohy už prešiel vaše miesto nastúpenia. Vyberte miesto ďalej po trase.' }), {
        status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: existing } = await supabase
      .from("ride_requests").select("id, payment_status, status")
      .eq("ride_id", ride_id).eq("passenger_id", profile.id).maybeSingle();
    if (existing && existing.payment_status === "paid" && existing.status !== "rejected" && existing.status !== "cancelled") {
      return new Response(JSON.stringify({ error: "Už ste si túto jazdu rezervovali" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Proportional pricing: charge passenger for the portion of the route they use.
    // Platform commission is ADDED ON TOP of the driver's price.
    const EARTH = 6371000;
    const toRad = (d: number) => (d * Math.PI) / 180;
    const haversine = (a: [number, number], b: [number, number]) => {
      const dLat = toRad(b[1] - a[1]); const dLng = toRad(b[0] - a[0]);
      const la1 = toRad(a[1]); const la2 = toRad(b[1]);
      const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
      return 2 * EARTH * Math.asin(Math.sqrt(h));
    };
    let route: [number, number][] | null = null;
    try {
      if (ride.route_polyline) {
        const p = JSON.parse(ride.route_polyline);
        if (Array.isArray(p) && p.length > 1 && Array.isArray(p[0]) && p[0].length === 2) route = p;
      }
    } catch { /* ignore */ }
    const origin: [number, number] = [Number(ride.origin_lng), Number(ride.origin_lat)];
    const dest: [number, number] = [Number(ride.destination_lng), Number(ride.destination_lat)];
    const pickup: [number, number] = [Number(pickup_lng), Number(pickup_lat)];
    const hasDropoff = dropoff_lat != null && dropoff_lng != null;
    const dropoffPt: [number, number] | null = hasDropoff ? [Number(dropoff_lng), Number(dropoff_lat)] : null;

    let totalM = 0;
    let segmentM = 0;
    if (route) {
      const cum: number[] = [0];
      for (let i = 1; i < route.length; i++) cum.push(cum[i - 1] + haversine(route[i - 1], route[i]));
      totalM = cum[cum.length - 1];
      const closestIdx = (pt: [number, number]) => {
        let min = Infinity, idx = 0;
        for (let i = 0; i < route!.length; i++) {
          const d = haversine(pt, route![i]);
          if (d < min) { min = d; idx = i; }
        }
        return idx;
      };
      if (dropoffPt) {
        const a = closestIdx(pickup), b = closestIdx(dropoffPt);
        segmentM = Math.abs(cum[Math.max(a, b)] - cum[Math.min(a, b)]);
      } else {
        segmentM = totalM;
      }
    } else {
      totalM = haversine(origin, dest);
      segmentM = dropoffPt ? haversine(pickup, dropoffPt) : totalM;
    }

    // Cestujúci platí online LEN rezervačný poplatok TakeMe podľa km pásma.
    // Cenu jazdy platí vodičovi v hotovosti v aute (model BlaBlaCar).
    const BOOKING_FEE_TIERS: { maxKm: number; fee: number }[] = [
      { maxKm: 20, fee: 2 },
      { maxKm: 50, fee: 3 },
      { maxKm: 100, fee: 4 },
      { maxKm: Number.POSITIVE_INFINITY, fee: 5 },
    ];
    const segmentKm = segmentM / 1000;
    void BOOKING_FEE_TIERS;

    const ratio = totalM > 0 ? Math.min(1, Math.max(0, segmentM / totalM)) : 1;
    const fullPrice = Number(ride.price_per_seat);
    const proportional = hasDropoff;
    const unitCash = Math.round((proportional ? fullPrice * ratio : fullPrice) * 100) / 100;
    const { data: credits } = body.use_free_credit === true
      ? await supabase.from('booking_credits').select('free_credits').eq('profile_id', profile.id).maybeSingle()
      : { data: null };
    const freeSeat = body.use_free_credit === true && Number(credits?.free_credits ?? 0) > 0;
    if (body.use_free_credit === true && !freeSeat) {
      return new Response(JSON.stringify({ error: 'Bezplatné miesto už nie je dostupné. Obnovte rezerváciu a skontrolujte cenu.' }), {
        status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    // Rezervačný poplatok = 15 % z ceny jazdy (úseku podľa km), minimálne 1 €.
    const { cashToDriver, bookingFee } = groupBookingTotals(unitCash, seatsCount, freeSeat);
    const chargedAmount = bookingFee;
    const amountCents = Math.round(chargedAmount * 100);
    if (!amountCents || amountCents < 50) {
      return new Response(JSON.stringify({ error: "Suma musí byť aspoň 0.50 €" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const ALLOWED_ORIGINS = ['https://takeme.sk', 'https://www.takeme.sk', 'https://hop-on-board-now.lovable.app'];
    const isAllowedReturn = (u: unknown) => { try { const x = new URL(String(u)); return ALLOWED_ORIGINS.includes(x.origin) || /^https:\/\/[a-z0-9-]+\.lovable\.app$/.test(x.origin) || /^https:\/\/[a-z0-9-]+\.lovableproject\.com$/.test(x.origin) || x.origin === 'http://localhost:8080'; } catch { return false; } };
    const safeReturnUrl = isAllowedReturn(return_url) ? String(return_url) : `https://www.takeme.sk/ride/${ride_id}?checkout=success&session_id={CHECKOUT_SESSION_ID}`;
    const stripe = createStripeClient(env);
    const session = await stripe.checkout.sessions.create({
      line_items: [{
        price_data: {
          currency: "eur",
          product_data: {
            name: `Rezervačný poplatok TakeMe: ${ride.origin_address} → ${ride.destination_address} (${segmentKm.toFixed(1)} km)`,
            description: `${seatsCount} miest. Cenu jazdy ${cashToDriver.toFixed(2)} € platíte vodičovi v hotovosti.${freeSeat ? ' Poplatok za jedno miesto zdarma.' : ''}`,
          },
          unit_amount: amountCents,
        },
        quantity: 1,
      }],
      mode: "payment",
      ui_mode: "embedded_page",
      return_url: safeReturnUrl,
      customer_email: userData.user.email,
      payment_intent_data: {
        // Blokácia na karte (strhne sa až po nástupe). Blokácia platí ~7 dní,
        // preto len pre jazdy do 6 dní; vzdialenejšie sa strhnú hneď.
        ...(new Date(ride.departure_time).getTime() - Date.now() < 6 * 24 * 3600 * 1000
          ? { capture_method: "manual" as const } : {}),
        description: `Rezervačný poplatok za jazdu`,
        metadata: {
          ride_id, passenger_profile_id: profile.id, seats_count: String(seatsCount),
        },
      },
      metadata: {
        seats_count: String(seatsCount),
        free_seat: freeSeat ? '1' : '0',
        kind: "ride_payment",
        ride_id,
        passenger_profile_id: profile.id,
        passenger_user_id: userData.user.id,
        pickup_address,
        pickup_lat: String(pickup_lat),
        pickup_lng: String(pickup_lng),
        dropoff_address: dropoff_address || "",
        dropoff_lat: dropoff_lat != null ? String(dropoff_lat) : "",
        dropoff_lng: dropoff_lng != null ? String(dropoff_lng) : "",
        message: (message || "").slice(0, 400),
        price_per_seat: String(ride.price_per_seat),
        cash_to_driver: String(cashToDriver),
        booking_fee: String(bookingFee),
        charged_amount: String(chargedAmount),
        segment_km: segmentKm.toFixed(3),
        total_km: (totalM / 1000).toFixed(3),
        proportional: proportional ? "1" : "0",
      },
    });


    return new Response(JSON.stringify({ clientSecret: session.client_secret }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("create-ride-payment error", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
