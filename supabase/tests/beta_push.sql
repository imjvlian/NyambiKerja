-- Synthetic transport only. Restore the real function on rollback.
begin;
create or replace function nyambi_private.expo_post(receipts boolean,payload jsonb) returns jsonb
language plpgsql set search_path='' as $$
begin
  if receipts then
    return '{"example":{"status":"error","details":{"error":"DeviceNotRegistered"}}}'::jsonb;
  end if;
  if payload->0->>'to' not like 'ExpoPushToken[fixture-%' then raise exception 'Unexpected destination'; end if;
  return '[{"status":"ok","id":"example"},{"status":"ok","id":"other"}]'::jsonb;
end;
$$;
do $$
declare
  worker uuid:=gen_random_uuid();
  employer uuid:=gen_random_uuid();
  manager uuid:=gen_random_uuid();
  sid uuid:=gen_random_uuid();
  job uuid:=gen_random_uuid();
  thread uuid:=gen_random_uuid();
  rid bigint;
  token text:='ExpoPushToken[fixture-'||sid||']';
begin
  if has_table_privilege('authenticated','nyambi_private.push_devices','SELECT')
    or has_table_privilege('anon','nyambi_private.push_delivery','SELECT')
    or has_function_privilege('anon','public.sync_beta_push(text,text[])','EXECUTE')
    then raise exception 'Unexpected access'; end if;
  insert into auth.users(id,raw_user_meta_data) values(worker,'{"role":"job_seeker"}'),
    (employer,'{"role":"employer"}'),(manager,'{"role":"job_seeker"}');
  update public.profiles set role='admin' where id=manager;
  insert into auth.sessions(id,user_id) values(sid,employer);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',worker,'session_id',sid)::text,true);
  begin
    perform public.sync_beta_push(token,array['chat']);
    raise exception 'Other session accepted';
  exception when others then if sqlerrm<>'Session required' then raise; end if; end;
  perform set_config('request.jwt.claims',jsonb_build_object('sub',employer,'session_id',sid)::text,true);
  perform public.sync_beta_push(token,array['chat']);
  insert into public.conversations(id,kind,reference,worker,employer,worker_name,company,title)
    values(thread,'job',job,worker,employer,'Uji','Uji','Uji');
  insert into public.chat_messages(conversation,seq,sender,request_id,body)
    values(thread,1,worker,'first','private fixture'),(thread,2,employer,'second','reply');
  select request_id into strict rid from nyambi_private.push_delivery where session_id=sid;
  if not exists(select from nyambi_private.push_delivery where request_id=rid and
    notification#>>'{data,recipient}'='employer/'||employer
    and notification::text not like '%private fixture%') then raise exception 'Chat routing'; end if;
  perform nyambi_private.process_push();
  insert into public.jobs(id,employer,deadline,payload) values(job,employer,current_date+1,'{}');
  insert into public.submissions(job_id,applicant,employer,payload) values(job,worker,employer,'{"events":[]}');
  if (select count(*) from nyambi_private.push_delivery where session_id=sid)<>1 then raise exception 'Muted topic'; end if;
  perform public.sync_beta_push(token,array['applications']);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',worker)::text,true);
  update public.submissions set payload='{"events":[{"stage":"withdrawn"}]}' where job_id=job;
  if (select count(*) from nyambi_private.push_delivery where session_id=sid)<>2 then raise exception 'Recruitment routing'; end if;
  if not exists(select from nyambi_private.push_delivery where request_id=rid and ticket='example')
    then raise exception 'Ticket handling'; end if;
  update nyambi_private.push_delivery set sent=now()-interval '17 minutes' where request_id=rid;
  perform nyambi_private.process_push();
  if exists(select from nyambi_private.push_devices where session_id=sid) then raise exception 'Expired device'; end if;
  sid:=gen_random_uuid();
  insert into auth.sessions(id,user_id) values(sid,manager);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',manager,'session_id',sid)::text,true);
  perform public.sync_beta_push(token,array['moderation']);
  insert into public.content_reports(reporter,kind,target,title,reason,description)
    values(worker,'job',job,'Uji','Uji','');
  if not exists(select from nyambi_private.push_delivery where session_id=sid) then raise exception 'Admin routing'; end if;
  perform public.sync_beta_push(null,'{}');
  if exists(select from nyambi_private.push_devices where session_id=sid) then raise exception 'Opt out'; end if;
end;
$$;
rollback;
