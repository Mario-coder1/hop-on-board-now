-- Run in one transaction with test.driver_user_id and test.passenger_user_id
-- set to two disposable auth users. Roll back afterwards; no real accounts.
DO $$
DECLARE
 d uuid; p uuid; ride uuid; req uuid; direct_wish uuid; offered_wish uuid;
 unrelated_wish uuid; later_wish uuid; other_person uuid; pin text; result jsonb;
BEGIN
 SELECT id INTO STRICT d FROM public.profiles WHERE user_id=current_setting('test.driver_user_id')::uuid;
 SELECT id INTO STRICT p FROM public.profiles WHERE user_id=current_setting('test.passenger_user_id')::uuid;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('role','service_role')::text,true);
 PERFORM set_config('app.free_booking','yes',true);
 INSERT INTO public.rides(driver_id,origin_address,origin_lat,origin_lng,destination_address,destination_lat,destination_lng,departure_time,available_seats,total_seats,price_per_seat)
 VALUES(d,'Skúšobný nástup PIN',48.37,17.58,'Skúšobný výstup PIN',49.22,18.74,'2099-06-20 22:30:00+00',3,3,5) RETURNING id INTO ride;
 INSERT INTO public.ride_wishes(passenger_id,origin_text,destination_text,travel_date)
 VALUES(p,'Skúšobný nástup PIN','Skúšobný výstup PIN','2099-06-21') RETURNING id INTO direct_wish;
 INSERT INTO public.ride_wishes(passenger_id,origin_text,destination_text,travel_date)
 VALUES(p,'Skúšobný ponúknutý úsek','Skúšobný cieľ ponuky','2099-06-21') RETURNING id INTO offered_wish;
 INSERT INTO public.ride_wishes(passenger_id,origin_text,destination_text,travel_date)
 VALUES(p,'Skúšobná iná cesta','Skúšobné iné mesto','2099-06-21') RETURNING id INTO unrelated_wish;
 INSERT INTO public.ride_wishes(passenger_id,origin_text,destination_text,travel_date)
 VALUES(p,'Skúšobný nástup PIN','Skúšobný výstup PIN','2099-06-22') RETURNING id INTO later_wish;
 INSERT INTO public.ride_wishes(passenger_id,origin_text,destination_text,travel_date)
 VALUES(d,'Skúšobný nástup PIN','Skúšobný výstup PIN','2099-06-21') RETURNING id INTO other_person;
 INSERT INTO public.ride_requests(ride_id,passenger_id,pickup_address,pickup_lat,pickup_lng,dropoff_address,dropoff_lat,dropoff_lng,status,payment_status)
 VALUES(ride,p,'Ulica 1, Skúšobný nástup PIN, Slovensko',48.37,17.58,'Ulica 2, Skúšobný výstup PIN, Slovensko',49.22,18.74,'accepted','free') RETURNING id,pin_code INTO req,pin;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('role','authenticated','sub',current_setting('test.driver_user_id'))::text,true);
 PERFORM public.offer_ride_for_wish(offered_wish,ride);
 IF NOT EXISTS(SELECT 1 FROM public.wish_ride_offers WHERE wish_id=offered_wish AND ride_id=ride) THEN RAISE EXCEPTION 'Offer linkage missing'; END IF;
 IF EXISTS(SELECT 1 FROM public.ride_wishes WHERE id IN (direct_wish,offered_wish) AND NOT active) THEN RAISE EXCEPTION 'Offer or acceptance closed wish before PIN'; END IF;
 result := public.verify_ride_request_pin(req,CASE WHEN pin='0000' THEN '9999' ELSE '0000' END);
 IF result->>'error'<>'invalid_pin' OR EXISTS(SELECT 1 FROM public.ride_wishes WHERE id IN (direct_wish,offered_wish) AND NOT active) THEN RAISE EXCEPTION 'Wrong PIN closed wish'; END IF;
 result := public.verify_ride_request_pin(req,pin);
 IF result->>'success'<>'true' THEN RAISE EXCEPTION 'Valid PIN failed: %', result; END IF;
 IF EXISTS(SELECT 1 FROM public.ride_wishes WHERE id IN (direct_wish,offered_wish) AND active) THEN RAISE EXCEPTION 'Verified boarding did not close matching wishes'; END IF;
 IF EXISTS(SELECT 1 FROM public.ride_wishes WHERE id IN (unrelated_wish,later_wish,other_person) AND NOT active) THEN RAISE EXCEPTION 'Unrelated wish was closed'; END IF;
 result := public.verify_ride_request_pin(req,pin);
 IF result->>'error'<>'already_used' THEN RAISE EXCEPTION 'Repeated PIN not rejected'; END IF;
 -- A new wish made after boarding must not be closed by later dropoff updates.
 UPDATE public.ride_wishes SET active=true WHERE id=unrelated_wish;
 UPDATE public.ride_requests SET status='completed' WHERE id=req;
 IF NOT EXISTS(SELECT 1 FROM public.ride_wishes WHERE id=unrelated_wish AND active) THEN RAISE EXCEPTION 'Dropoff closed another wish'; END IF;
 IF public.wish_address_matches('Trnava','Trnavany') OR public.wish_address_matches('Trnava',NULL) THEN RAISE EXCEPTION 'Unsafe address match'; END IF;
 IF NOT public.wish_address_matches('Trnava','Hlavná 1, 917 01 Trnava, Slovensko') THEN RAISE EXCEPTION 'City address not matched'; END IF;
 RAISE NOTICE 'PASS: offer, acceptance, wrong PIN, valid PIN, Slovak date, unrelated wish/day/person, repeated PIN, dropoff and city boundaries';
END $$;
