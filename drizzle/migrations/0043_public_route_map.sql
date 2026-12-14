CREATE OR REPLACE FUNCTION public.city_from_address(_addr text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT COALESCE(
    NULLIF(trim(substring(_addr from '\d{3} ?\d{2} ([^,]+)')), ''),
    NULLIF(trim(split_part(_addr, ',', 1)), '')
  );
$$;

CREATE OR REPLACE FUNCTION public.public_route_map()
RETURNS TABLE(from_city text, to_city text, from_lat numeric, from_lng numeric, to_lat numeric, to_lng numeric, rides integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.city_from_address(origin_address),
         public.city_from_address(destination_address),
         round(avg(origin_lat)::numeric, 2), round(avg(origin_lng)::numeric, 2),
         round(avg(destination_lat)::numeric, 2), round(avg(destination_lng)::numeric, 2),
         count(*)::int
  FROM public.rides
  WHERE status IN ('active', 'in_progress')
    AND departure_time > now() - interval '6 hours'
    AND origin_lat IS NOT NULL AND destination_lat IS NOT NULL
  GROUP BY 1, 2
  ORDER BY 7 DESC
  LIMIT 40;
$$;

REVOKE ALL ON FUNCTION public.public_route_map() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_route_map() TO anon, authenticated;