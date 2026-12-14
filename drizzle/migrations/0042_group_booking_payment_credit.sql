ALTER TABLE public.ride_requests ADD COLUMN free_credit_used boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION public.guard_free_booking()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE inviter uuid; BEGIN
IF TG_OP='INSERT' THEN
  IF NEW.free_credit_used AND coalesce(current_setting('app.group_free_credit',true),'')<>'yes' THEN RAISE EXCEPTION 'Neplatné použitie bezplatného miesta'; END IF;
  IF NEW.payment_status IN ('free','free_returned') AND coalesce(current_setting('app.free_booking',true),'')<>'yes' AND coalesce(auth.role(),'')<>'service_role' AND auth.uid() IS NOT NULL THEN RAISE EXCEPTION 'Neplatná rezervácia'; END IF;
  RETURN NEW;
END IF;
IF NEW.free_credit_used IS DISTINCT FROM OLD.free_credit_used THEN RAISE EXCEPTION 'Bezplatné miesto nemožno meniť'; END IF;
IF OLD.free_credit_used AND NEW.status IN ('rejected','cancelled') AND OLD.status NOT IN ('rejected','cancelled') AND NEW.pin_verified_at IS NULL THEN
 UPDATE public.booking_credits SET free_credits=free_credits+1 WHERE profile_id=NEW.passenger_id;
 NEW.free_credit_used:=false;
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
CREATE OR REPLACE FUNCTION public.book_company_group_ride(_ride_id uuid, _pickup_address text, _pickup_lat numeric, _pickup_lng numeric, _dropoff_address text, _dropoff_lat numeric, _dropoff_lng numeric, _message text, _seats_count integer)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE p uuid:=public.current_profile_id(); c record; r record; rid uuid; n int; used numeric; total numeric; segment numeric; cash numeric; fee numeric; route jsonb; pt jsonb; prev jsonb; dist numeric:=0; d1 numeric:=1e10; d2 numeric:=1e10; at1 numeric:=0; at2 numeric:=0; d numeric; BEGIN
IF _seats_count IS NULL OR _seats_count<1 THEN RAISE EXCEPTION 'Vyberte platný počet cestujúcich'; END IF;
SELECT co.* INTO c FROM public.company_modes s JOIN public.companies co ON co.id=s.company_id JOIN public.company_members m ON m.company_id=co.id AND m.profile_id=s.profile_id WHERE s.profile_id=p AND co.active AND m.active FOR UPDATE OF s;
IF c IS NULL THEN RAISE EXCEPTION 'Najprv sa pripojte k firme'; END IF;
SELECT * INTO r FROM public.rides WHERE id=_ride_id FOR UPDATE;
IF r IS NULL OR r.driver_id=p OR public.ride_segment_seats(r.id,_pickup_lat,_pickup_lng,_dropoff_lat,_dropoff_lng)<_seats_count OR r.status NOT IN ('active','in_progress') THEN RAISE EXCEPTION 'Jazda nie je dostupná'; END IF;
IF nullif(trim(_pickup_address),'') IS NULL OR nullif(trim(_dropoff_address),'') IS NULL OR _pickup_lat IS NULL OR _pickup_lng IS NULL OR _dropoff_lat IS NULL OR _dropoff_lng IS NULL OR abs(_pickup_lat)>90 OR abs(_dropoff_lat)>90 OR abs(_pickup_lng)>180 OR abs(_dropoff_lng)>180 THEN RAISE EXCEPTION 'Vyberte miesto nastúpenia aj vystúpenia'; END IF;
IF EXISTS(SELECT 1 FROM public.ride_requests WHERE ride_id=r.id AND passenger_id=p AND status NOT IN ('cancelled','rejected')) THEN RAISE EXCEPTION 'Jazdu už máte rezervovanú'; END IF;
total:=public.company_distance_km(r.origin_lat,r.origin_lng,r.destination_lat,r.destination_lng); segment:=public.company_distance_km(_pickup_lat,_pickup_lng,_dropoff_lat,_dropoff_lng);
BEGIN route:=r.route_polyline::jsonb; EXCEPTION WHEN others THEN route:=NULL; END;
IF jsonb_typeof(route)='array' AND jsonb_array_length(route)>1 THEN
FOR pt IN SELECT value FROM jsonb_array_elements(route) LOOP
IF prev IS NOT NULL THEN dist:=dist+public.company_distance_km((prev->>1)::numeric,(prev->>0)::numeric,(pt->>1)::numeric,(pt->>0)::numeric); END IF;
d:=public.company_distance_km(_pickup_lat,_pickup_lng,(pt->>1)::numeric,(pt->>0)::numeric); IF d<d1 THEN d1:=d; at1:=dist; END IF;
d:=public.company_distance_km(_dropoff_lat,_dropoff_lng,(pt->>1)::numeric,(pt->>0)::numeric); IF d<d2 THEN d2:=d; at2:=dist; END IF; prev:=pt; END LOOP;
total:=dist; segment:=abs(at2-at1);
END IF;
cash:=round(r.price_per_seat*CASE WHEN total>0 THEN least(1,segment/total) ELSE 1 END,2); fee:=greatest(1,round(cash*0.15,2))*_seats_count; cash:=cash*_seats_count;
IF cash<0 THEN RAISE EXCEPTION 'Neplatná cena jazdy'; END IF;
IF c.workdays_only AND extract(isodow FROM r.departure_time AT TIME ZONE 'Europe/Bratislava')>5 THEN RAISE EXCEPTION 'Benefit platí iba v pracovné dni'; END IF;
SELECT count(*),coalesce(sum(cash_to_driver+booking_fee),0) INTO n,used FROM public.company_ride_charges WHERE company_id=c.id AND profile_id=p AND period=date_trunc('month',now())::date AND status<>'cancelled';
IF n>=c.monthly_ride_limit OR used+cash+fee>c.monthly_amount_limit OR cash+fee>c.per_ride_limit THEN RAISE EXCEPTION 'Prekročený firemný limit. Pre bežnú jazdu sa odpojte od firmy.'; END IF;
PERFORM set_config('app.company_booking','yes',true);
INSERT INTO public.ride_requests(ride_id,passenger_id,pickup_address,pickup_lat,pickup_lng,dropoff_address,dropoff_lat,dropoff_lng,message,status,payment_status,company_id,price_per_seat_snapshot,amount_paid,paid_at,seats_count) VALUES(r.id,p,_pickup_address,_pickup_lat,_pickup_lng,_dropoff_address,_dropoff_lat,_dropoff_lng,_message,'pending','company_paid',c.id,r.price_per_seat,fee,now(),_seats_count) RETURNING id INTO rid;
INSERT INTO public.company_ride_charges(company_id,profile_id,ride_request_id,ride_id,work_email,cash_to_driver,booking_fee,segment_km,origin_address,destination_address,period) SELECT c.id,p,rid,r.id,m.work_email,cash,fee,segment,_pickup_address,_dropoff_address,date_trunc('month',now())::date FROM public.company_members m WHERE m.company_id=c.id AND m.profile_id=p LIMIT 1;
RETURN rid; END $function$;
REVOKE ALL ON FUNCTION public.book_company_group_ride(uuid,text,numeric,numeric,text,numeric,numeric,text,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.book_company_group_ride(uuid,text,numeric,numeric,text,numeric,numeric,text,integer) TO authenticated,service_role;

-- Only the verified Stripe session processor may redeem a group discount.
CREATE OR REPLACE FUNCTION public.insert_paid_group_booking(_booking jsonb, _use_free_credit boolean DEFAULT false)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE rid uuid; pid uuid:=(_booking->>'passenger_id')::uuid; credit_count integer; seats integer:=(_booking->>'seats_count')::integer;
BEGIN
 IF seats IS NULL OR seats<1 THEN RAISE EXCEPTION 'Vyberte platný počet cestujúcich'; END IF;
 IF nullif(_booking->>'stripe_session_id','') IS NULL THEN RAISE EXCEPTION 'Chýba overená platobná relácia'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(_booking->>'stripe_session_id',0));
 SELECT id INTO rid FROM public.ride_requests WHERE stripe_session_id=_booking->>'stripe_session_id';
 IF rid IS NOT NULL THEN RETURN rid; END IF;
 IF _use_free_credit THEN
 SELECT free_credits INTO credit_count FROM public.booking_credits WHERE profile_id=pid FOR UPDATE;
 IF coalesce(credit_count,0)<1 THEN RAISE EXCEPTION 'Bezplatné miesto už nie je dostupné. Poplatok vám vrátime; rezervujte znova.'; END IF;
 UPDATE public.booking_credits SET free_credits=free_credits-1 WHERE profile_id=pid;
 PERFORM set_config('app.group_free_credit','yes',true);
 END IF;
 INSERT INTO public.ride_requests(ride_id,passenger_id,pickup_address,pickup_lat,pickup_lng,dropoff_address,dropoff_lat,dropoff_lng,message,status,payment_status,stripe_session_id,stripe_payment_intent_id,amount_paid,price_per_seat_snapshot,currency,paid_at,payment_captured_at,seats_count,free_credit_used)
 VALUES((_booking->>'ride_id')::uuid,pid,_booking->>'pickup_address',(_booking->>'pickup_lat')::numeric,(_booking->>'pickup_lng')::numeric,nullif(_booking->>'dropoff_address',''),(_booking->>'dropoff_lat')::numeric,(_booking->>'dropoff_lng')::numeric,_booking->>'message','pending','paid',_booking->>'stripe_session_id',_booking->>'stripe_payment_intent_id',(_booking->>'amount_paid')::numeric,(_booking->>'price_per_seat_snapshot')::numeric,_booking->>'currency',(_booking->>'paid_at')::timestamptz,(_booking->>'payment_captured_at')::timestamptz,seats,_use_free_credit) RETURNING id INTO rid;
 PERFORM set_config('app.group_free_credit','',true);
 RETURN rid;
END; $$;
REVOKE ALL ON FUNCTION public.insert_paid_group_booking(jsonb,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.insert_paid_group_booking(jsonb,boolean) TO service_role;
