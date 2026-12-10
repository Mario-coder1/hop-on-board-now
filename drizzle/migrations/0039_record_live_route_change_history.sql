ALTER TABLE public.rides ADD COLUMN route_change_history jsonb NOT NULL DEFAULT '[]'::jsonb;
COMMENT ON COLUMN public.rides.route_change_history IS 'Server-maintained route change timestamps, recorded from deployment onward; no historical backfill.';
CREATE FUNCTION public.record_live_route_change_history() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.route_change_history := '[]'::jsonb;
    IF NEW.live_route_polyline IS NOT NULL THEN
      NEW.route_change_history := jsonb_build_array(jsonb_build_object('changed_at', clock_timestamp(), 'action', 'changed'));
    END IF;
  ELSE
    NEW.route_change_history := OLD.route_change_history;
    IF NEW.live_route_polyline IS DISTINCT FROM OLD.live_route_polyline THEN
      NEW.route_change_history := OLD.route_change_history || jsonb_build_array(jsonb_build_object('changed_at', clock_timestamp(), 'action', CASE WHEN NEW.live_route_polyline IS NULL THEN 'restored' ELSE 'changed' END));
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.record_live_route_change_history() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER zz_record_live_route_change_history BEFORE INSERT OR UPDATE ON public.rides FOR EACH ROW EXECUTE FUNCTION public.record_live_route_change_history();