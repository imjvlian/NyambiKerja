begin;
insert into auth.users(id,raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000005'||i)::uuid,
 jsonb_build_object('role',case when i=2 then 'job_seeker' else 'employer' end)
from generate_series(1,3) i;
set local role authenticated;
do $$
declare
 company_id text := '00000000-0000-4000-8000-000000000051';
 worker_id text := '00000000-0000-4000-8000-000000000052';
 other_company text := '00000000-0000-4000-8000-000000000053';
 service uuid;
 brief uuid;
 room uuid;
begin
 perform set_config('request.jwt.claim.sub',worker_id,true);
 service := public.publish_project('Logo','Sampel desain',10000,1,0);
 begin
   perform public.open_conversation('freelancer',service);
   raise exception 'Worker cannot initiate';
 exception when no_data_found then null; end;
 perform set_config('request.jwt.claim.sub',company_id,true);
 brief := public.publish_project('Logo','Sampel brief',10000,1,0);
 begin
   perform public.open_conversation('freelancer',brief);
   raise exception 'Employer brief is not a service';
 exception when no_data_found then null; end;
 room := public.open_conversation('freelancer',service);
 if public.open_conversation('freelancer',service) is distinct from room
    or not exists(select from public.conversations where id=room and kind='freelancer'
      and reference=service and worker=worker_id::uuid and employer=company_id::uuid and title='Logo')
   then raise exception 'Incorrect service conversation'; end if;
 perform public.send_chat(room,'test1','pesan sintetis');
 perform set_config('request.jwt.claim.sub',other_company,true);
 if exists(select from public.conversations where id=room)
    or exists(select from public.chat_messages where conversation=room)
    or public.open_conversation('freelancer',service)=room
   then raise exception 'Conversation leaked to another employer'; end if;
 perform set_config('request.jwt.claim.sub',worker_id,true);
 perform public.close_project_post(service);
 if not exists(select from public.chat_messages where conversation=room)
   then raise exception 'Missing worker history'; end if;
 perform set_config('request.jwt.claim.sub',company_id,true);
 begin
   perform public.open_conversation('freelancer',service);
   raise exception 'Closed service accepted';
 exception when no_data_found then null; end;
end;
$$;
rollback;
