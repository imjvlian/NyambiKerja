create or replace function public.current_freelancer_boost() returns setof public.freelancer_boosts
language sql stable security invoker set search_path='' as $$
  select * from public.freelancer_boosts
  where worker=auth.uid() and starts_at<=now() and expires_at>now()
  order by expires_at desc limit 1
$$;

-- Keep rotation synchronized without sharing per-worker receipts.
create function public.boost_search_window()
returns table(authors uuid[],slot bigint,refresh_ms integer)
language sql stable security definer set search_path='' as $$
  select coalesce(array_agg(distinct a.author),'{}'::uuid[]),
    floor(extract(epoch from now())/900)::bigint,
    ceil(1000*least(900-mod(extract(epoch from now()),900),
      extract(epoch from min(b.expires_at)-now())))::integer
  from public.boosted_freelancer_authors() a
  join public.freelancer_boosts b on b.worker=a.author and b.starts_at<=now() and b.expires_at>now()
$$;
revoke all on function public.boost_search_window() from public,anon;
grant execute on function public.boost_search_window() to authenticated;
