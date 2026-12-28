create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  employer uuid not null references public.profiles on delete cascade,
  active boolean not null default true,
  created timestamptz not null default now(),
  payload jsonb not null
);
create index tasks_owner on public.tasks(employer);
create table public.task_claims (
  task_id uuid not null references public.tasks on delete cascade,
  worker uuid not null references public.profiles on delete cascade,
  employer uuid not null references public.profiles on delete cascade,
  started timestamptz not null,
  deadline timestamptz not null,
  status text not null check(status in ('claimed','submitted','verified','rejected')),
  proof uuid unique references public.profile_images,
  primary key(task_id,worker)
);
create index claims_worker on public.task_claims(worker);
create index claims_firm on public.task_claims(employer);
create table public.task_payments (
  task_id uuid not null,
  worker uuid not null,
  employer uuid not null references public.profiles,
  amount bigint not null check(amount > 0),
  paid_at timestamptz not null default now(),
  primary key(task_id,worker),
  foreign key(task_id,worker) references public.task_claims on delete cascade
);
create index task_paid_by on public.task_payments(employer);
create index task_paid_to on public.task_payments(worker);
alter table public.tasks enable row level security;
alter table public.task_claims enable row level security;
alter table public.task_payments enable row level security;
revoke all on public.tasks,public.task_claims,public.task_payments from public, anon, authenticated;
grant select on public.tasks,public.task_claims,public.task_payments to authenticated;
grant select on public.task_claims to service_role;
create policy claims_parties on public.task_claims for select to authenticated
 using ((select auth.uid()) in (worker,employer));
create policy task_payments_parties on public.task_payments for select to authenticated
 using ((select auth.uid()) in (worker,employer));
create policy tasks_visible on public.tasks for select to authenticated
 using (active or employer = (select auth.uid()) or exists(
    select from public.task_claims c where c.task_id = tasks.id and c.worker = (select auth.uid())
 ));

-- Serialize simulated debits per employer. Replace the initial allowance with the unified ledger in 08.8.
create function nyambi_private.task_balance(actor uuid) returns bigint
language plpgsql set search_path = '' as $$
begin
  perform from public.profiles where id = actor and role = 'employer' for update;
  if not found then raise exception 'Employer required'; end if;
  return 12500000 - coalesce((select sum(amount) from public.task_payments where employer = actor),0);
end;
$$;

create function public.post_task(input jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  result uuid;
  field text;
begin
  input := input - array['id','remainingQuota'];
  if jsonb_typeof(input) is distinct from 'object' or length(input::text) > 30000
    or input - array['title','description','employerName','steps','proofRequired','platform','reward','quota','timeLimitMinutes'] <> '{}'
    or jsonb_typeof(input->'steps') is distinct from 'array' or jsonb_array_length(input->'steps') = 0
    or exists(select from jsonb_array_elements(input->'steps') e where jsonb_typeof(e) <> 'string' or trim(e#>>'{}') = '')
    then raise exception 'Invalid task'; end if;
  foreach field in array array['title','description','employerName','proofRequired','platform'] loop
    if jsonb_typeof(input->field) is distinct from 'string' or trim(input->>field) = '' then raise exception 'Missing field'; end if;
  end loop;
  foreach field in array array['reward','quota','timeLimitMinutes'] loop
    if jsonb_typeof(input->field) is distinct from 'number' or input->>field !~ '^[1-9][0-9]{0,7}$'
      then raise exception 'Invalid amount'; end if;
  end loop;
  if input->>'platform' not in ('instagram','google_maps','tiktok','youtube','other')
    or (input->>'reward')::bigint * (input->>'quota')::bigint > nyambi_private.task_balance(actor)
    then raise exception 'Invalid budget or platform'; end if;
  insert into public.tasks(employer,payload) values(actor,input) returning id into result;
  return result;
end;
$$;

create function nyambi_private.used_quota(target uuid) returns integer
language sql set search_path = '' as $$
  select count(*)::int from public.task_claims where task_id = target
    and (status in ('submitted','verified') or (status = 'claimed' and deadline > clock_timestamp()))
$$;

create function public.task_feed() returns table(id uuid, employer uuid, active boolean, payload jsonb, remaining integer)
language sql security definer set search_path = '' as $$
  select t.id,t.employer,t.active,t.payload,(t.payload->>'quota')::integer - nyambi_private.used_quota(t.id)
  from public.tasks t where t.active or t.employer = auth.uid() or exists(
    select from public.task_claims c where c.worker = auth.uid() and c.task_id = t.id)
  order by t.created desc,t.id
$$;

create function public.toggle_task(target uuid,enabled boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare task public.tasks; remaining integer;
begin
  select * into strict task from public.tasks where id = target and employer = auth.uid() for update;
  remaining := (task.payload->>'quota')::int - nyambi_private.used_quota(target);
  if enabled and (remaining <= 0 or (task.payload->>'reward')::bigint * remaining > nyambi_private.task_balance(auth.uid()))
    then raise exception 'Unavailable'; end if;
  update public.tasks set active = enabled where id = target;
end;
$$;

create function public.claim_task(target uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare task public.tasks; actor uuid := auth.uid(); stamp timestamptz;
begin
  if not exists(select from public.profiles where id = actor and role = 'job_seeker') then raise exception 'Worker required'; end if;
  select * into strict task from public.tasks where id = target and active for update;
  if nyambi_private.used_quota(target) >= (task.payload->>'quota')::int then raise exception 'Full'; end if;
  stamp := clock_timestamp();
  insert into public.task_claims(task_id,worker,employer,status,started,deadline)
    values(target,actor,task.employer,'claimed',stamp,stamp + make_interval(mins => (task.payload->>'timeLimitMinutes')::int));
end;
$$;

create function public.submit_proof(target uuid,image_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid();
begin
  perform from public.tasks where id = target for update;
  perform from public.profile_images where id = image_id and owner_id = actor and purpose = 'proof'
    and delivery = 'authenticated' for update;
  if not found then raise exception 'Invalid proof'; end if;
  update public.task_claims set status = 'submitted',proof = image_id
    where task_id = target and worker = actor and status = 'claimed' and deadline > clock_timestamp();
  if not found then raise exception 'Claim unavailable'; end if;
end;
$$;

create function public.review_proof(target uuid, claimant uuid, approved boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); reward bigint;
begin
  select (payload->>'reward')::bigint into strict reward from public.tasks where id = target and employer = actor for update;
  update public.task_claims set status = case when approved then 'verified' else 'rejected' end
    where task_id = target and worker = claimant and status = 'submitted' and proof is not null and approved is not null;
  if not found then raise exception 'Proof unavailable'; end if;
  if approved then
    if reward > nyambi_private.task_balance(actor) then raise exception 'Insufficient funds'; end if;
    insert into public.task_payments(task_id,worker,employer,amount) values(target,claimant,actor,reward);
  end if;
end;
$$;
revoke all on function nyambi_private.task_balance(uuid),nyambi_private.used_quota(uuid) from public,anon,authenticated;
revoke all on function public.post_task(jsonb),public.task_feed(),public.toggle_task(uuid,boolean),public.claim_task(uuid),
 public.submit_proof(uuid,uuid),public.review_proof(uuid,uuid,boolean) from public,anon;
grant execute on function public.post_task(jsonb),public.task_feed(),public.toggle_task(uuid,boolean),public.claim_task(uuid),
 public.submit_proof(uuid,uuid),public.review_proof(uuid,uuid,boolean) to authenticated;
