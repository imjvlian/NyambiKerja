-- Purchases start at clock_timestamp() after taking the wallet lock. Use that
-- same clock so an immediate read in the purchasing transaction sees its receipt.
create or replace function public.current_freelancer_boost() returns setof public.freelancer_boosts
language sql volatile security invoker set search_path='' as $$
  with instant as (select clock_timestamp() as at_time)
  select b.* from public.freelancer_boosts b cross join instant
  where b.worker=auth.uid() and b.starts_at<=at_time and b.expires_at>at_time
  order by b.expires_at desc limit 1
$$;
