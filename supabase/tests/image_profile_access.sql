-- No external requests. All fixtures, including the synthetic claim, are rolled back.
begin;
do $$
declare
  worker_id uuid:=gen_random_uuid();
  company_id uuid:=gen_random_uuid();
  job_id uuid:=gen_random_uuid();
  image_id uuid:=gen_random_uuid();
begin
  insert into auth.users(id,raw_user_meta_data) values
    (worker_id,'{"role":"job_seeker"}'),(company_id,'{"role":"employer"}');
  insert into public.tasks(id,employer,payload)
    values(job_id,company_id,'{"quota":1,"timeLimitMinutes":120,"title":"Fixture","reward":1000}');
  perform set_config('request.jwt.claim.sub',worker_id::text,true);
  perform set_config('test.task_id',job_id::text,true);
  perform set_config('test.image_id',image_id::text,true);
end;
$$;
set local role service_role;
do $$
declare
  actor uuid:=auth.uid();
  img uuid:=current_setting('test.image_id')::uuid;
begin
  perform role,details from public.profiles where id=actor and role='job_seeker';
  if not found then raise exception 'Image service cannot read worker profile'; end if;
  insert into public.profile_images(id,owner_id,purpose,asset_id,public_id,version,delivery)
    values(img,actor,'proof',img::text,'nyambi/proof/'||img,1,'authenticated');
end;
$$;
set local role authenticated;
do $$
declare
  job_id uuid:=current_setting('test.task_id')::uuid;
  img uuid:=current_setting('test.image_id')::uuid;
begin
  if has_table_privilege('authenticated','public.profile_images','select')
    or has_any_column_privilege('anon','public.profiles','select')
    then raise exception 'Unexpected client privileges'; end if;
  perform public.claim_task(job_id);
  perform public.submit_proof(job_id,img);
  if not exists(select from public.task_claims where task_id=job_id and worker=auth.uid()
      and status='submitted' and proof=img) then raise exception 'Proof missing'; end if;
end;
$$;
rollback;
