CREATE TEMP TABLE route_history_guard_test (id integer PRIMARY KEY, live_route_polyline text, route_change_history jsonb NOT NULL DEFAULT '[]'::jsonb) ON COMMIT DROP;
CREATE TRIGGER record_history_test BEFORE INSERT OR UPDATE ON route_history_guard_test FOR EACH ROW EXECUTE FUNCTION public.record_live_route_change_history();
DO $$
DECLARE h jsonb;
BEGIN
  INSERT INTO route_history_guard_test(id, route_change_history) VALUES (1, '[{"changed_at":"2000-01-01T00:00:00Z","action":"changed"}]');
  SELECT route_change_history INTO h FROM route_history_guard_test WHERE id=1;
  IF h <> '[]'::jsonb THEN RAISE EXCEPTION 'Client-supplied insert history was not rejected'; END IF;
  UPDATE route_history_guard_test SET live_route_polyline='[[17,48],[18,49]]' WHERE id=1;
  SELECT route_change_history INTO h FROM route_history_guard_test WHERE id=1;
  IF jsonb_array_length(h) <> 1 OR h->0->>'action' <> 'changed' OR (h->0->>'changed_at')::timestamptz < statement_timestamp() THEN RAISE EXCEPTION 'First change must have a server timestamp'; END IF;
  UPDATE route_history_guard_test SET live_route_polyline='[[17,48],[18,49]]', route_change_history='[]' WHERE id=1;
  IF (SELECT route_change_history FROM route_history_guard_test WHERE id=1) <> h THEN RAISE EXCEPTION 'Same-route save or tampering changed history'; END IF;
  UPDATE route_history_guard_test SET live_route_polyline='[[17,48],[19,49]]', route_change_history='[]' WHERE id=1;
  SELECT route_change_history INTO h FROM route_history_guard_test WHERE id=1;
  IF jsonb_array_length(h) <> 2 THEN RAISE EXCEPTION 'Second route change must append history'; END IF;
  UPDATE route_history_guard_test SET live_route_polyline=NULL WHERE id=1;
  SELECT route_change_history INTO h FROM route_history_guard_test WHERE id=1;
  IF jsonb_array_length(h) <> 3 OR h->2->>'action' <> 'restored' THEN RAISE EXCEPTION 'Return to original route must be recorded'; END IF;
  UPDATE route_history_guard_test SET route_change_history='[]' WHERE id=1;
  IF (SELECT route_change_history FROM route_history_guard_test WHERE id=1) <> h THEN RAISE EXCEPTION 'History-only tampering must not erase entries'; END IF;
END;
$$;