CREATE OR REPLACE FUNCTION public.guard_free_booking()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE inviter uuid; BEGIN
IF TG_OP='INSERT' THEN
  IF NEW.payment_status IN ('free','free_returned') AND coalesce(current_setting('app.free_booking',true),'')<>'yes' AND coalesce(auth.role(),'')<>'service_role' AND auth.uid() IS NOT NULL THEN RAISE EXCEPTION 'Neplatná rezervácia'; END IF;
  RETURN NEW;
END IF;
IF OLD.payment_status='free' AND NEW.payment_status IS DISTINCT FROM OLD.payment_status AND coalesce(current_setting('app.free_booking',true),'')<>'yes' AND coalesce(auth.role(),'')<>'service_role' AND auth.uid() IS NOT NULL THEN RAISE EXCEPTION 'Neplatná zmena'; END IF;
-- Vodič odmietol/zrušil alebo nevyzdvihol pred nástupom → bezplatná rezervácia sa vracia
IF OLD.payment_status='free' AND NEW.status IN ('rejected','cancelled') AND OLD.status NOT IN ('rejected','cancelled') AND NEW.pin_verified_at IS NULL THEN
  UPDATE public.booking_credits SET free_credits=free_credits+1 WHERE profile_id=NEW.passenger_id;
  NEW.payment_status:='free_returned';
END IF;
-- Odmena za pozvanie: prvý nástup pozvaného → pozývateľ dostane 1 bezplatnú rezerváciu (nie ak pozývateľ je vodič tej jazdy)
IF NEW.pin_verified_at IS NOT NULL AND OLD.pin_verified_at IS NULL THEN
  UPDATE public.booking_credits SET referral_rewarded_at=now() WHERE profile_id=NEW.passenger_id AND referred_by IS NOT NULL AND referral_rewarded_at IS NULL AND referred_by IS DISTINCT FROM (SELECT driver_id FROM public.rides WHERE id=NEW.ride_id) RETURNING referred_by INTO inviter;
  IF inviter IS NOT NULL THEN
    UPDATE public.booking_credits SET free_credits=free_credits+1 WHERE profile_id=inviter;
    INSERT INTO public.notifications(profile_id,title,message) VALUES (inviter,'🎁 Odmena za pozvanie','Tvoj kamarát absolvoval prvú jazdu. Ďalšia rezervácia je pre teba zdarma.');
  END IF;
END IF;
RETURN NEW; END $function$;

ALTER TABLE public.ride_requests ADD COLUMN IF NOT EXISTS pin_failed_attempts integer NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.generate_ride_request_pin()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $f$
BEGIN
  NEW.pin_code := lpad(((('x' || encode(extensions.gen_random_bytes(4), 'hex'))::bit(32)::bigint) % 10000)::text, 4, '0');
  NEW.pin_failed_attempts := 0;
  RETURN NEW;
END $f$;

CREATE OR REPLACE FUNCTION public.verify_ride_request_pin(_request_id uuid, _pin text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $f$
DECLARE v_req record;
BEGIN
  SELECT rr.id, rr.pin_code, rr.pin_used, rr.pin_verified_at, rr.status, rr.pin_failed_attempts, r.driver_id
    INTO v_req FROM public.ride_requests rr JOIN public.rides r ON r.id = rr.ride_id
   WHERE rr.id = _request_id FOR UPDATE OF rr;
  IF NOT FOUND THEN RETURN jsonb_build_object('success', false, 'error', 'not_found'); END IF;
  IF v_req.driver_id <> public.current_profile_id() THEN RETURN jsonb_build_object('success', false, 'error', 'forbidden'); END IF;
  IF v_req.pin_used = true OR v_req.pin_verified_at IS NOT NULL THEN RETURN jsonb_build_object('success', false, 'error', 'already_used'); END IF;
  IF v_req.pin_failed_attempts >= 5 THEN RETURN jsonb_build_object('success', false, 'error', 'locked'); END IF;
  IF v_req.pin_code IS DISTINCT FROM _pin THEN
    UPDATE public.ride_requests SET pin_failed_attempts = pin_failed_attempts + 1 WHERE id = _request_id;
    RETURN jsonb_build_object('success', false, 'error', 'invalid_pin');
  END IF;
  UPDATE public.ride_requests
     SET pin_verified_at = now(), pin_used = true,
         driver_confirmed_at = COALESCE(driver_confirmed_at, now()),
         passenger_confirmed_at = COALESCE(passenger_confirmed_at, now()),
         status = 'picked_up'
   WHERE id = _request_id;
  RETURN jsonb_build_object('success', true);
END $f$;

CREATE OR REPLACE FUNCTION public.protect_profile_stats()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $f$
BEGIN
  IF current_user IN ('authenticated','anon') THEN
    NEW.rating := OLD.rating;
    NEW.total_rides := OLD.total_rides;
    IF NOT public.has_role(auth.uid(), 'admin') THEN
      NEW.banned := OLD.banned;
      NEW.banned_at := OLD.banned_at;
      NEW.ban_reason := OLD.ban_reason;
      NEW.badge := OLD.badge;
    END IF;
  END IF;
  RETURN NEW;
END $f$;