-- No client access to viewer identities. Expose only the worker's own totals.
create table public.freelancer_boost_events (
  boost_id uuid not null references public.freelancer_boosts(id) on delete cascade,
  viewer uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('impression','profile','chat')),
  day_utc date not null default ((now() at time zone 'UTC')::date),
  primary key (boost_id,viewer,kind,day_utc)
);
create index freelancer_boost_events_viewer on public.freelancer_boost_events(viewer);
alter table public.freelancer_boost_events enable row level security;
revoke all on public.freelancer_boost_events from public,anon,authenticated;

-- The caller identifies only the service. Resolve viewer, campaign and day on the server.
create function public.record_boost_event(post_id uuid,event_kind text) returns void
language sql volatile security definer set search_path='' as $$
  insert into public.freelancer_boost_events(boost_id,viewer,kind)
  select b.id,v.id,event_kind
  from public.project_posts p
  join public.profiles w on w.id=p.author and w.role='job_seeker'
  join public.freelancer_boosts b on b.worker=w.id
  join public.profiles v on v.id=auth.uid() and v.role='employer'
  where p.id=post_id and p.active and p.side='worker'
    and b.starts_at<=now() and b.expires_at>now()
    and event_kind in ('impression','profile','chat')
  on conflict do nothing
$$;

create function public.my_boost_stats() returns table(impressions bigint,visits bigint,chats bigint)
language sql stable security definer set search_path='' as $$
  select count(*) filter (where e.kind='impression'),
         count(*) filter (where e.kind='profile'),
         count(*) filter (where e.kind='chat')
  from public.freelancer_boost_events e
  join public.freelancer_boosts b on b.id=e.boost_id
  join public.profiles w on w.id=b.worker
  where w.id=auth.uid() and w.role='job_seeker'
$$;
revoke all on function public.record_boost_event(uuid,text),public.my_boost_stats() from public,anon;
grant execute on function public.record_boost_event(uuid,text),public.my_boost_stats() to authenticated;
