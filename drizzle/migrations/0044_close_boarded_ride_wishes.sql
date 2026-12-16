CREATE TABLE public.wish_ride_offers (
 wish_id uuid NOT NULL REFERENCES public.ride_wishes(id) ON DELETE CASCADE,
 ride_id uuid NOT NULL REFERENCES public.rides(id) ON DELETE CASCADE,
 PRIMARY KEY (wish_id, ride_id)
);
GRANT ALL ON public.wish_ride_offers TO service_role;
ALTER TABLE public.wish_ride_offers ENABLE ROW LEVEL SECURITY;
CREATE INDEX wish_ride_offers_ride_idx ON public.wish_ride_offers(ride_id);
CREATE INDEX IF NOT EXISTS ride_wishes_passenger_date_idx ON public.ride_wishes(passenger_id, travel_date) WHERE active;

CREATE OR REPLACE FUNCTION public.offer_ride_for_wish(_wish_id uuid, _ride_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me uuid := public.current_profile_id(); w record; r record; v_name text;
BEGIN
 IF v_me IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
 SELECT * INTO r FROM rides WHERE id = _ride_id AND driver_id = v_me;
 IF NOT FOUND THEN RAISE EXCEPTION 'ride not found'; END IF;
 SELECT * INTO w FROM ride_wishes WHERE id = _wish_id AND active = true;
 IF NOT FOUND OR w.passenger_id = v_me THEN RETURN; END IF;
 INSERT INTO public.wish_ride_offers(wish_id,ride_id) VALUES(w.id,r.id) ON CONFLICT DO NOTHING;
 SELECT full_name INTO v_name FROM profiles WHERE id = v_me;
 INSERT INTO notifications(profile_id, title, message, is_global)
 VALUES (w.passenger_id, '🚗 Vodič ti ponúkol jazdu!',
 coalesce(v_name,'Vodič') || ' ponúkol jazdu ' || r.origin_address || ' → ' || r.destination_address || ' (' || to_char(r.departure_time AT TIME ZONE 'Europe/Bratislava','DD.MM. HH24:MI') || '). Otvor: /ride/' || r.id, false);
 PERFORM public.send_push_via_edge(w.passenger_id, '🚗 Vodič ti ponúkol jazdu!',
 coalesce(v_name,'Vodič') || ' ponúkol jazdu ' || r.origin_address || ' → ' || r.destination_address || '. Klikni a rezervuj si miesto.',
 jsonb_build_object('rideId', r.id, 'type', 'wish_offer', 'url', '/ride/' || r.id));
END $$;
REVOKE ALL ON FUNCTION public.offer_ride_for_wish(uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.offer_ride_for_wish(uuid,uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.wish_address_matches(_wish text,_address text)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT COALESCE(length(trim(_wish)) >= 2 AND (
 lower(trim(_wish)) = lower(trim(_address)) OR
 lower(trim(_wish)) = lower(trim(public.city_from_address(_address))) OR
 position(' ' || lower(regexp_replace(trim(_wish),'[^[:alnum:]]+',' ','g')) || ' ' IN
 ' ' || lower(regexp_replace(trim(_address),'[^[:alnum:]]+',' ','g')) || ' ') > 0
 ),false);
$$;
REVOKE ALL ON FUNCTION public.wish_address_matches(text,text) FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.close_boarded_ride_wishes()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_date date;
BEGIN
 IF NEW.pin_verified_at IS NULL OR OLD.pin_verified_at IS NOT NULL OR NEW.status NOT IN ('picked_up','completed') THEN RETURN NEW; END IF;
 SELECT (departure_time AT TIME ZONE 'Europe/Bratislava')::date INTO v_date FROM public.rides WHERE id=NEW.ride_id;
 UPDATE public.ride_wishes w SET active=false
 WHERE w.active AND w.passenger_id=NEW.passenger_id AND w.travel_date=v_date
 AND w.created_at <= NEW.pin_verified_at AND (
 EXISTS(SELECT 1 FROM public.wish_ride_offers o WHERE o.wish_id=w.id AND o.ride_id=NEW.ride_id)
 OR (public.wish_address_matches(w.origin_text,NEW.pickup_address)
 AND public.wish_address_matches(w.destination_text,NEW.dropoff_address))
 );
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.close_boarded_ride_wishes() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER close_boarded_ride_wishes AFTER UPDATE OF pin_verified_at ON public.ride_requests
FOR EACH ROW EXECUTE FUNCTION public.close_boarded_ride_wishes();

CREATE OR REPLACE FUNCTION public.ring_ride_wishes_changed()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF TG_OP='DELETE' THEN
  IF NOT EXISTS(SELECT 1 FROM old_rows) THEN RETURN NULL; END IF;
 ELSE
  IF NOT EXISTS(SELECT 1 FROM new_rows) THEN RETURN NULL; END IF;
 END IF;
 PERFORM realtime.send('{}'::jsonb,'changed','ride-wishes',true);
 RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.ring_ride_wishes_changed() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER ring_ride_wishes_insert AFTER INSERT ON public.ride_wishes REFERENCING NEW TABLE AS new_rows FOR EACH STATEMENT EXECUTE FUNCTION public.ring_ride_wishes_changed();
CREATE TRIGGER ring_ride_wishes_update AFTER UPDATE ON public.ride_wishes REFERENCING NEW TABLE AS new_rows FOR EACH STATEMENT EXECUTE FUNCTION public.ring_ride_wishes_changed();
CREATE TRIGGER ring_ride_wishes_delete AFTER DELETE ON public.ride_wishes REFERENCING OLD TABLE AS old_rows FOR EACH STATEMENT EXECUTE FUNCTION public.ring_ride_wishes_changed();
CREATE POLICY "Authenticated ride wishes doorbell" ON realtime.messages FOR SELECT TO authenticated USING (realtime.topic()='ride-wishes' AND auth.uid() IS NOT NULL);