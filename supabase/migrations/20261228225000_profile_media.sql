-- Each account owns its profile, including the private company draft.
alter table public.profiles add column details jsonb not null default '{}'::jsonb
  check (jsonb_typeof(details) = 'object' and octet_length(details::text) <= 262144);

create table public.profile_images (
  id uuid primary key,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  purpose text not null check (purpose in ('avatar','logo','portfolio','proof')),
  asset_id text unique not null,
  public_id text unique not null,
  version bigint not null,
  delivery text not null check (delivery in ('upload','authenticated')),
  url text,
  created_at timestamptz not null default now(),
  check (case when purpose = 'proof' then delivery = 'authenticated' and url is null
    else delivery = 'upload' and url is not null end)
);
create index profile_images_owner on public.profile_images(owner_id, created_at);
alter table public.profile_images enable row level security;
revoke all on public.profile_images from public, anon, authenticated;
grant select, insert, delete on public.profile_images to service_role;

-- Merge only changed fields. ID and role are never taken from the payload.
create function public.save_profile_fields(patch jsonb)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  account uuid := auth.uid();
  current_role_name text;
  allowed text[] := array['name','phone','photo','noExperience','experience','education',
    'skillRatings','certificates','availability','jobPreferences','location','company','resume','portfolios'];
begin
  select role into current_role_name from public.profiles where id = account;
  if current_role_name is null or patch is null or jsonb_typeof(patch) <> 'object'
    or patch - allowed <> '{}'::jsonb then
    raise exception 'Invalid profile fields';
  end if;
  if patch ? 'company' and current_role_name <> 'employer' then
    raise exception 'Company profile requires employer';
  end if;
  if patch ? 'name' and jsonb_typeof(patch->'name') <> 'string' then
    raise exception 'Invalid display name';
  end if;
  if exists (select 1 from jsonb_each(patch) f where jsonb_typeof(f.value) <> 'null'
    and jsonb_typeof(f.value) <> case
      when f.key in ('company','jobPreferences','resume') then 'object'
      when f.key in ('experience','education','skillRatings','certificates','portfolios') then 'array'
      when f.key = 'noExperience' then 'boolean' else 'string' end) then
    raise exception 'Invalid profile field type';
  end if;
  if patch->>'photo' is not null and not exists (
    select 1 from public.profile_images where owner_id = account and url = patch->>'photo'
      and purpose = case when current_role_name = 'employer' then 'logo' else 'avatar' end
  ) then raise exception 'Unknown profile image'; end if;
  if exists (select 1 from jsonb_array_elements(coalesce(nullif(patch->'portfolios','null'), '[]')) item
    where item->>'mediaKind' = 'image' and not exists (
      select 1 from public.profile_images where owner_id = account and url = item->>'url' and purpose = 'portfolio'
    )) then raise exception 'Unknown portfolio image'; end if;
  update public.profiles set
    display_name = coalesce(btrim(patch->>'name'), display_name),
    details = jsonb_strip_nulls(details || (patch - 'name'))
    where id = account;
end;
$$;
revoke all on function public.save_profile_fields(jsonb) from public, anon;
grant execute on function public.save_profile_fields(jsonb) to authenticated;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 5242880, array['application/pdf']);

create policy documents_owner_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text
    and lower(storage.extension(name)) = 'pdf');
create policy documents_owner_read on storage.objects for select to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy documents_owner_remove on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
