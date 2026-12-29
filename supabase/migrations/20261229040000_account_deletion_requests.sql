-- Approval queues a separate operator task. No RPC here deletes any account.
create table nyambi_private.account_deletion_requests (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  requested_at timestamptz not null default clock_timestamp(),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id) on delete set null,
  check (reviewed_by is null or reviewed_by <> user_id),
  check ((status = 'pending') = (reviewed_at is null))
);

alter table nyambi_private.account_deletion_requests enable row level security;
revoke all on nyambi_private.account_deletion_requests from public, anon, authenticated;

create function public.account_deletion_request(action text default 'status')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor constant uuid := auth.uid();
  submitted timestamptz;
  state text;
begin
  if action is null or action not in ('status', 'request', 'cancel') then
    raise exception 'Invalid deletion action' using errcode = '22023';
  end if;

  -- Serialize request and cancellation even when no pending row exists yet.
  if action = 'status' then
    perform 1 from public.profiles where id = actor;
  else
    perform 1 from public.profiles where id = actor for update;
  end if;
  if not found then
    raise exception 'Account required' using errcode = '42501';
  end if;

  if action = 'request' then
    insert into nyambi_private.account_deletion_requests as r(user_id)
      values (actor) on conflict (user_id) do update
      set status = 'pending', reviewed_at = null, reviewed_by = null,
          requested_at = greatest(clock_timestamp(), r.requested_at + interval '1 microsecond')
      where r.status = 'rejected';
  elsif action = 'cancel' then
    delete from nyambi_private.account_deletion_requests where user_id = actor and status = 'pending';
  end if;

  select requested_at, status into submitted, state
    from nyambi_private.account_deletion_requests where user_id = actor;
  return jsonb_build_object(
    'status', coalesce(state, 'none'),
    'requested_at', submitted
  );
end;
$$;

create function public.account_deletion_queue()
returns table (user_id uuid, requested_at timestamptz, role text, display_name text, status text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select from public.profiles p where p.id = auth.uid() and p.role = 'admin') then
    raise exception 'Admin required' using errcode = '42501';
  end if;
  return query
    select r.user_id, r.requested_at, p.role, p.display_name, r.status
    from nyambi_private.account_deletion_requests r
    join public.profiles p on p.id = r.user_id
    where r.status in ('pending', 'approved')
    order by r.requested_at, r.user_id;
end;
$$;

create function public.account_deletion_review(target_id uuid, submitted_at timestamptz, decision text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor constant uuid := auth.uid();
begin
  if actor = target_id or not exists (select from public.profiles p where p.id = actor and p.role = 'admin') then
    raise exception 'Independent admin required' using errcode = '42501';
  end if;
  -- A decision on an old queue item must never apply to a resubmission.
  if decision is null or decision not in ('approve', 'reject') then
    raise exception 'Invalid review decision' using errcode = '22023';
  end if;
  update nyambi_private.account_deletion_requests
    set reviewed_at = clock_timestamp(), reviewed_by = actor,
        status = case when decision = 'approve' then 'approved' else 'rejected' end
    where user_id = target_id and requested_at = submitted_at and status = 'pending';
  if not found then
    raise exception 'Request no longer pending' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.account_deletion_request(text), public.account_deletion_queue(),
  public.account_deletion_review(uuid, timestamptz, text) from public, anon;
grant execute on function public.account_deletion_request(text), public.account_deletion_queue(),
  public.account_deletion_review(uuid, timestamptz, text) to authenticated;
