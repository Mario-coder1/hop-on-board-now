-- Integration test: all created rows and notifications roll back in a subtransaction.
DO $$
DECLARE d uuid; p uuid; r uuid; q uuid; q2 uuid; n integer;
BEGIN
 SELECT id INTO d FROM public.profiles WHERE NOT coalesce(banned,false) ORDER BY id LIMIT 1;
 SELECT id INTO p FROM public.profiles WHERE id<>d AND NOT coalesce(banned,false) ORDER BY id LIMIT 1;
 IF d IS NULL OR p IS NULL THEN RAISE EXCEPTION 'Two profiles required for capacity integration test'; END IF;
 BEGIN
  INSERT INTO public.rides(driver_id,origin_address,origin_lat,origin_lng,destination_address,destination_lat,destination_lng,departure_time,available_seats,price_per_seat,status,route_polyline)
  VALUES(d,'TEST skupina začiatok',48,17,'TEST skupina koniec',48,19,now()+interval '1 day',3,10,'active','[[17,48],[18,48],[19,48]]') RETURNING id INTO r;
  INSERT INTO public.ride_requests(ride_id,passenger_id,pickup_address,pickup_lat,pickup_lng,dropoff_address,dropoff_lat,dropoff_lng,status,payment_status,seats_count)
  VALUES(r,p,'TEST nástup',48,17,'TEST výstup',48,19,'pending','unpaid',2) RETURNING id INTO q;
  UPDATE public.ride_requests SET status='accepted' WHERE id=q;
  SELECT full_route_seats INTO n FROM public.rides WHERE id=r;
  IF n<>1 THEN RAISE EXCEPTION 'Group acceptance must occupy two seats, got %',n; END IF;
  BEGIN
   INSERT INTO public.ride_requests(ride_id,passenger_id,pickup_address,pickup_lat,pickup_lng,dropoff_address,dropoff_lat,dropoff_lng,status,payment_status,seats_count)
   VALUES(r,p,'TEST nástup',48,17,'TEST výstup',48,19,'pending','unpaid',2);
   RAISE EXCEPTION 'Oversized group was accepted';
  EXCEPTION WHEN others THEN
   IF SQLERRM NOT LIKE 'Na zvolenom úseku%' THEN RAISE; END IF;
  END;
  BEGIN
   UPDATE public.ride_requests SET seats_count=1 WHERE id=q;
   RAISE EXCEPTION 'Booking quantity was mutable';
  EXCEPTION WHEN others THEN
   IF SQLERRM NOT LIKE 'Počet cestujúcich vytvorenej rezervácie%' THEN RAISE; END IF;
  END;
  UPDATE public.ride_requests SET status='cancelled' WHERE id=q;
  SELECT full_route_seats INTO n FROM public.rides WHERE id=r;
  IF n<>3 THEN RAISE EXCEPTION 'Cancellation must release all group seats, got %',n; END IF;
  UPDATE public.ride_requests SET status='cancelled' WHERE id=q;
  SELECT full_route_seats INTO n FROM public.rides WHERE id=r;
  IF n<>3 THEN RAISE EXCEPTION 'Repeated cancellation must not add seats'; END IF;
  INSERT INTO public.ride_requests(ride_id,passenger_id,pickup_address,pickup_lat,pickup_lng,dropoff_address,dropoff_lat,dropoff_lng,status,payment_status,seats_count)
  VALUES(r,p,'TEST nástup',48,17,'TEST medzizastávka',48,18,'pending','unpaid',3) RETURNING id INTO q;
  UPDATE public.ride_requests SET status='accepted' WHERE id=q;
  INSERT INTO public.ride_requests(ride_id,passenger_id,pickup_address,pickup_lat,pickup_lng,dropoff_address,dropoff_lat,dropoff_lng,status,payment_status,seats_count)
  VALUES(r,p,'TEST medzizastávka',48,18,'TEST výstup',48,19,'pending','unpaid',3) RETURNING id INTO q2;
  UPDATE public.ride_requests SET status='accepted' WHERE id=q2;
  SELECT full_route_seats INTO n FROM public.rides WHERE id=r;
  IF n<>0 THEN RAISE EXCEPTION 'Adjacent three-person groups should reuse the same three seats'; END IF;
  RAISE EXCEPTION USING ERRCODE='P9999', MESSAGE='group_capacity_tests_passed_rollback';
 EXCEPTION WHEN SQLSTATE 'P9999' THEN NULL;
 END;
 IF EXISTS(SELECT 1 FROM public.rides WHERE id=r) THEN RAISE EXCEPTION 'Test ride was not rolled back'; END IF;
END $$;
