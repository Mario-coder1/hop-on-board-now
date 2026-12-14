ALTER TABLE public.ride_requests ADD COLUMN seats_count integer NOT NULL DEFAULT 1 CHECK (seats_count > 0);

CREATE OR REPLACE FUNCTION public.segment_free_seats(_capacity integer,_segments jsonb,_start double precision,_end double precision)
RETURNS integer LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 WITH intervals AS (SELECT (v->>0)::double precision a,(v->>1)::double precision b,coalesce((v->>2)::integer,1) seats FROM jsonb_array_elements(coalesce(_segments,'[]'::jsonb)) v),
 points AS (SELECT _start x UNION SELECT a FROM intervals WHERE a>_start AND a<_end),
 occupancy AS (SELECT (SELECT coalesce(sum(seats),0) FROM intervals WHERE a<=x AND b>x) n FROM points)
 SELECT greatest(0,_capacity-coalesce((SELECT max(n)::integer FROM occupancy),0));
$$;

CREATE OR REPLACE FUNCTION public.ride_segment_seats(_ride_id uuid,_pickup_lat numeric,_pickup_lng numeric,_dropoff_lat numeric,_dropoff_lng numeric,_exclude uuid DEFAULT NULL)
RETURNS integer LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE r record; s record; segments jsonb;
BEGIN
 SELECT * INTO r FROM public.rides WHERE id=_ride_id;
 IF NOT FOUND OR r.status NOT IN ('active','in_progress') THEN RETURN 0; END IF;
 SELECT * INTO s FROM public.seat_segment(r.route_polyline,_pickup_lat,_pickup_lng,_dropoff_lat,_dropoff_lng);
 SELECT coalesce(jsonb_agg(jsonb_build_array(coalesce(q.segment_start_m,0),coalesce(q.segment_end_m,1e15),q.seats_count)),'[]'::jsonb) INTO segments FROM public.ride_requests q WHERE q.ride_id=r.id AND q.status IN ('accepted','driver_arrived','picked_up') AND (_exclude IS NULL OR q.id<>_exclude);
 RETURN public.segment_free_seats(coalesce(r.total_seats,r.available_seats),segments,s.start_m,s.end_m);
END; $$;

CREATE OR REPLACE FUNCTION public.guard_segment_capacity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r record; s record; seats integer;
BEGIN
 IF NEW.seats_count IS NULL OR NEW.seats_count<1 THEN RAISE EXCEPTION 'Vyberte platný počet cestujúcich'; END IF;
 IF TG_OP='UPDATE' THEN
 IF NEW.ride_id IS DISTINCT FROM OLD.ride_id OR NEW.passenger_id IS DISTINCT FROM OLD.passenger_id THEN RAISE EXCEPTION 'Rezerváciu nemožno presunúť'; END IF;
 IF NEW.seats_count IS DISTINCT FROM OLD.seats_count THEN RAISE EXCEPTION 'Počet cestujúcich vytvorenej rezervácie nemožno meniť'; END IF;
 END IF;
 SELECT * INTO r FROM public.rides WHERE id=NEW.ride_id FOR UPDATE;
 IF TG_OP='INSERT' OR OLD.segment_end_m=1e15 OR NEW.pickup_lat IS DISTINCT FROM OLD.pickup_lat OR NEW.pickup_lng IS DISTINCT FROM OLD.pickup_lng OR NEW.dropoff_lat IS DISTINCT FROM OLD.dropoff_lat OR NEW.dropoff_lng IS DISTINCT FROM OLD.dropoff_lng THEN
 SELECT * INTO s FROM public.seat_segment(r.route_polyline,NEW.pickup_lat,NEW.pickup_lng,NEW.dropoff_lat,NEW.dropoff_lng);
 NEW.segment_start_m:=s.start_m; NEW.segment_end_m:=s.end_m;
 ELSE NEW.segment_start_m:=OLD.segment_start_m; NEW.segment_end_m:=OLD.segment_end_m; END IF;
 IF TG_OP='INSERT' OR (NEW.status IN ('accepted','driver_arrived','picked_up') AND (NEW.status IS DISTINCT FROM OLD.status OR NEW.segment_start_m IS DISTINCT FROM OLD.segment_start_m OR NEW.segment_end_m IS DISTINCT FROM OLD.segment_end_m)) THEN
 IF r.status NOT IN ('active','in_progress') THEN RAISE EXCEPTION 'Jazda nie je dostupná'; END IF;
 seats:=public.ride_segment_seats(NEW.ride_id,NEW.pickup_lat,NEW.pickup_lng,NEW.dropoff_lat,NEW.dropoff_lng,NEW.id);
 IF seats<NEW.seats_count THEN RAISE EXCEPTION 'Na zvolenom úseku nie je dostatok voľných miest pre všetkých cestujúcich'; END IF;
 END IF;
 RETURN NEW;
END; $$;

CREATE OR REPLACE FUNCTION public.refresh_ride_seats()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE rid uuid; cap integer; segments jsonb; full_free integer; any_free integer; old_setting text; route_end double precision;
BEGIN
 IF TG_OP='DELETE' THEN rid:=OLD.ride_id; ELSE rid:=NEW.ride_id; END IF;
 SELECT total_seats INTO cap FROM public.rides WHERE id=rid FOR UPDATE;
 IF NOT FOUND THEN RETURN NULL; END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_array(coalesce(segment_start_m,0),coalesce(segment_end_m,1e15),seats_count)),'[]'::jsonb) INTO segments FROM public.ride_requests WHERE ride_id=rid AND status IN ('accepted','driver_arrived','picked_up');
 SELECT s.end_m INTO route_end FROM public.rides r CROSS JOIN LATERAL public.seat_segment(r.route_polyline,r.origin_lat,r.origin_lng,r.destination_lat,r.destination_lng) s WHERE r.id=rid;
 full_free:=public.segment_free_seats(cap,segments,0,1e15);
 WITH intervals AS (SELECT (v->>0)::double precision a,(v->>1)::double precision b,(v->>2)::integer seats FROM jsonb_array_elements(segments) v), points AS (SELECT 0::double precision x UNION SELECT b FROM intervals WHERE b<coalesce(route_end,1e15)-1), occupancy AS (SELECT (SELECT coalesce(sum(seats),0) FROM intervals WHERE a<=x AND b>x) n FROM points)
 SELECT greatest(0,cap-coalesce(min(n)::integer,0)) INTO any_free FROM occupancy;
 old_setting:=coalesce(current_setting('app.refresh_seats',true),'');
 PERFORM set_config('app.refresh_seats','yes',true);
 UPDATE public.rides SET available_seats=any_free,full_route_seats=full_free WHERE id=rid;
 PERFORM set_config('app.refresh_seats',old_setting,true);
 RETURN NULL;
END; $$;

DO $$ BEGIN
 IF public.segment_free_seats(4,'[[0,100,2]]',0,100)<>2 THEN RAISE EXCEPTION 'Two passengers must occupy two seats'; END IF;
 IF public.segment_free_seats(4,'[[0,100,2],[50,150,2]]',0,150)<>0 THEN RAISE EXCEPTION 'Overlapping groups must occupy four seats'; END IF;
 IF public.segment_free_seats(2,'[[0,100,2],[100,200,2]]',0,200)<>0 THEN RAISE EXCEPTION 'Adjacent groups must reuse seats'; END IF;
 IF public.segment_free_seats(2,'[[0,100,2]]',100,200)<>2 THEN RAISE EXCEPTION 'Seats free after dropoff'; END IF;
 IF public.segment_free_seats(4,'[[0,100]]',0,100)<>3 THEN RAISE EXCEPTION 'Legacy reservations remain one seat'; END IF;
 IF public.segment_free_seats(4,'[]',0,100)<>4 THEN RAISE EXCEPTION 'Cancelled groups release all seats'; END IF;
END $$;