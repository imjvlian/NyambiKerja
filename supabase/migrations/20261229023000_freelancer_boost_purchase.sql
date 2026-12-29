-- Each purchase is a snapshot. Catalog changes never rewrite a receipt.
create table public.freelancer_boosts (
  id uuid primary key default gen_random_uuid(),
  worker uuid not null references public.profiles(id) on delete cascade,
  request_id text not null,
  plan_id text not null references public.freelancer_boost_plans(id),
  plan_name text not null,
  price integer not null check (price > 0),
  days integer not null check (days > 0),
  starts_at timestamptz not null,
  expires_at timestamptz not null check (expires_at > starts_at),
  entry_id uuid unique not null references public.sim_entries(id) on delete cascade,
  unique(worker,request_id)
);
create index freelancer_boost_expiry on public.freelancer_boosts(worker,expires_at desc);
alter table public.freelancer_boosts enable row level security;
revoke all on public.freelancer_boosts from public,anon,authenticated;
grant select on public.freelancer_boosts to authenticated;
create policy own_freelancer_boosts on public.freelancer_boosts for select to authenticated
  using (worker=(select auth.uid()));

create function public.current_freelancer_boost() returns setof public.freelancer_boosts
language sql stable security invoker set search_path='' as $$
  select * from public.freelancer_boosts where worker=auth.uid() and expires_at>now()
    order by expires_at desc limit 1
$$;

create function public.buy_freelancer_boost(
  request_key text, package_id text, expected_price integer, expected_days integer
) returns public.freelancer_boosts
language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  profile public.profiles;
  plan public.freelancer_boost_plans;
  receipt public.freelancer_boosts;
  d jsonb;
  email_address text;
  phone_number text;
  score integer;
  debit uuid;
  started timestamptz;
begin
  if request_key is null or request_key !~ '^[a-zA-Z0-9-]{8,80}$' then raise exception 'Invalid request'; end if;
  -- Same lock as simulate_wallet. Serialize retries, purchases and other spending.
  select * into profile from public.profiles where id=actor and role='job_seeker' for update;
  if not found then raise exception 'Worker required'; end if;
  select * into receipt from public.freelancer_boosts where worker=actor and request_id=request_key;
  if found then
    if (receipt.plan_id,receipt.price,receipt.days) is distinct from (package_id,expected_price,expected_days)
      then raise exception 'Request mismatch'; end if;
    return receipt;
  end if;
  if exists(select from public.freelancer_boosts where worker=actor and expires_at>clock_timestamp())
    then raise exception 'Boost active'; end if;
  select * into plan from public.freelancer_boost_plans where id=package_id and active for share;
  if not found or plan.price is distinct from expected_price or plan.days is distinct from expected_days
    then raise exception 'Plan changed'; end if;

  d := profile.details;
  select email,coalesce(d->>'phone',raw_user_meta_data->>'phone') into email_address,phone_number
    from auth.users where id=actor and email_confirmed_at is not null;
  if not found then raise exception 'Verification required'; end if;
  -- Six of the seven profile fields meet the 80% threshold.
  select count(*) into score from (values
    (profile.display_name ~ '[^[:space:]]'),
    (email_address ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
    (regexp_replace(phone_number,'[[:space:]()-]','','g') ~ '^[+]?[0-9]{8,15}$'),
    (exists(select from public.profile_images where owner_id=actor and purpose='avatar' and url=d->>'photo')),
    (exists(select from jsonb_array_elements(d->'skillRatings') s
      where jsonb_typeof(s->'name')='string' and s->>'name' ~ '[^[:space:]]')),
    (exists(select from jsonb_array_elements(d->'education') e where e->>'sekolah' ~ '[^[:space:]]'
      and jsonb_typeof(e->'sekolah')='string' and jsonb_typeof(e->'jurusan')='string' and jsonb_typeof(e->'lulus')='string')),
    (d->'noExperience'='true'::jsonb or exists(select from jsonb_array_elements(d->'experience') e
      where e->>'jabatan' ~ '[^[:space:]]' and e->>'perusahaan' ~ '[^[:space:]]' and btrim(e->>'tahun') ~ '^[0-9]{4}$'
      and jsonb_typeof(e->'jabatan')='string' and jsonb_typeof(e->'perusahaan')='string' and jsonb_typeof(e->'tahun')='string'))
  ) as fields(complete) where complete;
  if score < 6 then raise exception 'Incomplete profile'; end if;
  if not exists(select from jsonb_array_elements(d->'portfolios') p
    where jsonb_typeof(p->'title')='string' and p->>'title' ~ '[^[:space:]]'
      and jsonb_typeof(p->'url')='string' and p->>'url' ~ '[^[:space:]]'
      and jsonb_typeof(p->'id')='string' and jsonb_typeof(p->'description')='string' and jsonb_typeof(p->'createdAt')='string'
      and case p->>'mediaKind'
        when 'link' then p->>'url' ~* '^https://[^[:space:]/]+'
        when 'image' then exists(select from public.profile_images where owner_id=actor and purpose='portfolio' and url=p->>'url')
        when 'file' then exists(select from storage.objects where bucket_id='documents' and name=actor::text||'/'||(p->>'id')||'.pdf'
          and p->>'id' ~ '^portfolio-[0-9]+$')
        else false end)
    then raise exception 'Portfolio required'; end if;
  if (select coalesce(sum(delta),0) from public.sim_entries where account=actor) < plan.price
    then raise exception 'Insufficient balance'; end if;
  started := clock_timestamp();
  insert into public.sim_entries(account,operation,kind,delta,description)
    values(actor,'freelancer:'||request_key,'boost',-plan.price,'Boost Freelancer · '||plan.name||' · '||plan.days||' hari')
    returning id into debit;
  insert into public.freelancer_boosts(worker,request_id,plan_id,plan_name,price,days,starts_at,expires_at,entry_id)
    values(actor,request_key,plan.id,plan.name,plan.price,plan.days,started,started+plan.days*interval '24 hours',debit)
    returning * into receipt;
  return receipt;
end;
$$;
revoke all on function public.buy_freelancer_boost(text,text,integer,integer),public.current_freelancer_boost() from public,anon;
grant execute on function public.buy_freelancer_boost(text,text,integer,integer),public.current_freelancer_boost() to authenticated;
