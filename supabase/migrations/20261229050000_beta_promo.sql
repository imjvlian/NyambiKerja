-- Test ads have no server verification. Explicit opt-in on development only.
create table nyambi_private.beta_promo_config (enabled boolean primary key check(enabled));
create table nyambi_private.beta_promo_events (
  worker uuid references public.profiles(id) on delete cascade,
  token text not null,
  action text not null,
  day date not null,
  views integer not null,
  points integer not null,
  credits integer not null,
  primary key(worker,token)
);
revoke all on nyambi_private.beta_promo_config, nyambi_private.beta_promo_events from public,anon,authenticated;

alter table public.freelancer_boosts
  alter column plan_id drop not null,
  alter column entry_id drop not null,
  drop constraint freelancer_boosts_price_check,
  add constraint freelancer_boosts_source check (
    (price>0 and plan_id is not null and entry_id is not null)
    or (price=0 and plan_id is null and entry_id is null and days=1 and request_id like 'promo-%')
  );

create function public.beta_promo(operation text, request_key text, legacy jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  profile public.profiles;
  today date;
  total integer;
  watched integer;
  available integer;
  previous text;
  started timestamptz;
  d jsonb;
  email_address text;
  phone_number text;
  score integer;
begin
  if not exists(select from nyambi_private.beta_promo_config where enabled)
    then raise exception 'Promo disabled'; end if;
  if operation is null or operation not in ('read','earn','redeem','export','boost')
    or request_key is null or request_key !~ '^[a-zA-Z0-9-]{8,80}$'
    then raise exception 'Invalid request'; end if;
  select * into profile from public.profiles where id=actor and role='job_seeker' for update;
  if not found then raise exception 'Worker required'; end if;
  today := (clock_timestamp() at time zone 'Asia/Jakarta')::date;

  -- One bounded import of the device's previous demo balance.
  insert into nyambi_private.beta_promo_events values(actor,'legacy','legacy',today,
    case when legacy->>'day'=today::text then greatest(0,least(5,coalesce((legacy->>'views')::int,0))) else 0 end,
    greatest(0,least(50,coalesce((legacy->>'points')::int,0))),
    greatest(0,least(5,coalesce((legacy->>'credits')::int,0))))
    on conflict do nothing;
  select sum(points),sum(credits),coalesce(sum(views) filter(where day=today),0)
    into total,available,watched from nyambi_private.beta_promo_events where worker=actor;
  select action into previous from nyambi_private.beta_promo_events where worker=actor and token=request_key;
  if previous is not null and previous<>operation then raise exception 'Request mismatch'; end if;
  if previous is null and operation<>'read' then
    if operation='earn' and watched>=5 then raise exception 'Daily limit'; end if;
    if (operation='redeem' and total<10) or (operation='boost' and total<50)
      then raise exception 'Insufficient points'; end if;
    if operation='export' and available<1 then raise exception 'No credit'; end if;
    if operation='boost' then
      if exists(select from public.freelancer_boosts where worker=actor and expires_at>clock_timestamp())
        then raise exception 'Boost active'; end if;
      if not exists(select from public.project_posts where author=actor and side='worker' and active)
        then raise exception 'Service required'; end if;
      -- Same eligibility as buy_freelancer_boost.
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
      started := clock_timestamp();
      insert into public.freelancer_boosts(worker,request_id,plan_name,price,days,starts_at,expires_at)
        values(actor,'promo-'||request_key,'Boost promo',0,1,started,started+interval '24 hours');
    end if;
    insert into nyambi_private.beta_promo_events values(actor,request_key,operation,today,
      case when operation='earn' then 1 else 0 end,
      case operation when 'earn' then 10 when 'redeem' then -10 when 'boost' then -50 else 0 end,
      case operation when 'redeem' then 1 when 'export' then -1 else 0 end)
    returning total+points,available+credits,watched+views into total,available,watched;
  end if;
  return jsonb_build_object('day',today,'views',watched,'points',total,'credits',available);
end;
$$;
revoke all on function public.beta_promo(text,text,jsonb) from public,anon;
grant execute on function public.beta_promo(text,text,jsonb) to authenticated;
