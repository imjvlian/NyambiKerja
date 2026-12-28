begin;
insert into auth.users(id,raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000006'||i)::uuid,
 jsonb_build_object('role',case when i=1 then 'employer' else 'job_seeker' end)
from generate_series(1,3) i;
set local role authenticated;
do $$
declare
 company text := '00000000-0000-4000-8000-000000000061';
 worker text := '00000000-0000-4000-8000-000000000062';
 post_id uuid;
 project uuid;
 room uuid;
begin
 perform set_config('request.jwt.claim.sub',company,true);
 post_id := public.publish_project('Uji','Kebutuhan uji',10,1,0);
 perform set_config('request.jwt.claim.sub',worker,true);
 project := public.offer_project(post_id,'Proyek fiktif',10);
 room := public.open_conversation('project',project);
 perform public.send_chat(room,'test1','pesan sintetis');
 perform public.send_chat(room,'test1','pesan sintetis');
 insert into public.notice_reads(notice) values('fixture');
 perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000063',true);
 if exists(select from public.chat_messages where conversation=room) or exists(select from public.notice_reads where notice='fixture')
  then raise exception 'Foreign data'; end if;
 begin
   perform public.send_chat(room,'test2','ditolak');
   raise exception 'Foreign sender';
 exception when no_data_found then null; end;
 perform set_config('request.jwt.claim.sub',company,true);
 if public.open_conversation('project',project) <> room or (select count(*) from public.chat_messages where conversation=room)<>1
   then raise exception 'Duplicate'; end if;
 perform public.read_chat(room,1);
 perform public.read_chat(room,0);
 if not exists(select from public.conversations where id=room and employer_read=1 and last_seq=1)
   then raise exception 'Read receipt'; end if;
end;
$$;
rollback;
