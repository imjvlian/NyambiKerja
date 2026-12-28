-- Private account records. Public employer and worker listings are separate.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('job_seeker', 'employer', 'admin')),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 100),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;

create policy read_own_profile on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

create policy update_own_profile on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create schema if not exists nyambi_private;
revoke all on schema nyambi_private from public, anon, authenticated;

-- Only the two self-service roles are accepted. Later metadata edits have no effect.
create function nyambi_private.create_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, role, display_name)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' = 'employer'
      then 'employer' else 'job_seeker' end,
    coalesce(nullif(btrim(left(new.raw_user_meta_data ->> 'display_name', 100)), ''), 'Pengguna')
  );
  return new;
end;
$$;

revoke all on function nyambi_private.create_profile() from public, anon, authenticated;

create trigger nyambi_create_profile
after insert on auth.users
for each row execute function nyambi_private.create_profile();
