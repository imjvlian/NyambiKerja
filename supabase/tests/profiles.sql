-- Run as database owner in development only. All fixtures are rolled back.
begin;

insert into auth.users (id, raw_user_meta_data) values
  ('00000000-0000-4000-8000-000000000081', '{"role":"employer","display_name":"  Tim Uji  "}'),
  ('00000000-0000-4000-8000-000000000082', '{"role":"admin","display_name":" "}');

do $$
begin
  if not exists (select 1 from public.profiles
    where id = '00000000-0000-4000-8000-000000000082'
      and role = 'job_seeker' and display_name = 'Pengguna') then
    raise exception 'Unexpected default profile';
  end if;
  if has_table_privilege('anon', 'public.profiles', 'select')
    or has_any_column_privilege('anon', 'public.profiles', 'update')
    or has_table_privilege('authenticated', 'public.profiles', 'insert,delete')
    or has_column_privilege('authenticated', 'public.profiles', 'role', 'update')
    or has_column_privilege('authenticated', 'public.profiles', 'id', 'update') then
    raise exception 'Unexpected profile grant';
  end if;
end;
$$;

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000081';

do $$
begin
  if (select count(*) from public.profiles) <> 1 or not exists
    (select 1 from public.profiles where id = auth.uid() and role = 'employer' and display_name = 'Tim Uji') then
    raise exception 'Profile visibility mismatch';
  end if;
  update public.profiles set display_name = 'Tim Baru' where id = auth.uid();
  if not found then raise exception 'Owner update failed'; end if;
  update public.profiles set display_name = 'Tidak diizinkan'
    where id = '00000000-0000-4000-8000-000000000082';
  if found then raise exception 'Unexpected cross-account update'; end if;
end;
$$;

reset role;
rollback;
