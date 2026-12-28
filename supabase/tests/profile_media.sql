begin;
insert into auth.users (id, raw_user_meta_data) values
 ('00000000-0000-4000-8000-000000000084', '{"role":"job_seeker"}'),
 ('00000000-0000-4000-8000-000000000085', '{"role":"employer"}');

do $$
begin
  if not exists (select 1 from storage.buckets where id='documents' and not public
    and allowed_mime_types = array['application/pdf'] and file_size_limit = 5242880) then
    raise exception 'Expected private PDF bucket';
  end if;
  if has_function_privilege('anon', 'public.save_profile_fields(jsonb)', 'execute') or
    has_table_privilege('authenticated', 'public.profile_images', 'insert,select,delete') then
    raise exception 'Unexpected client grants';
  end if;
end;
$$;

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000084';
select public.save_profile_fields('{"phone":"0800","name":"Uji"}');
select public.save_profile_fields('{"phone":null,"jobPreferences":{"types":[]}}');

do $$
declare invalid jsonb;
begin
  if not exists (select 1 from public.profiles where display_name = 'Uji'
    and not details ? 'phone' and details ? 'jobPreferences') then raise exception 'Merge failed'; end if;
  foreach invalid in array array['{"role":"admin"}'::jsonb,'{"company":{}}','{"photo":"file:///demo"}','{"experience":1}'] loop
    begin
      perform public.save_profile_fields(invalid);
    exception when raise_exception then continue;
    end;
    raise exception 'Invalid payload was accepted';
  end loop;
end;
$$;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000085';
select public.save_profile_fields('{"company":{"name":"Uji"}}');
reset role;
rollback;
