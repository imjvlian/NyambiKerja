begin;
insert into auth.users(id,raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000004'||i)::uuid,
 jsonb_build_object('role',case when i=1 then 'employer' else 'job_seeker' end)
from generate_series(1,3) i;
update public.profiles set role='admin' where id='00000000-0000-4000-8000-000000000043';
set local role authenticated;
do $$
declare
 company text := '00000000-0000-4000-8000-000000000041';
 worker text := '00000000-0000-4000-8000-000000000042';
 task uuid;
 report uuid;
begin
 perform set_config('request.jwt.claim.sub',company,true);
  if exists(select from public.sim_entries where account=company::uuid) then raise exception 'Unexpected starting balance'; end if;
  perform public.simulate_wallet('fixture','{"kind":"topup","amount":12500000,"method":"QRIS"}');
 task := public.post_task('{"title":"Uji","employerName":"Uji","platform":"other","steps":["uji"],
    "proofRequired":"gambar","description":"Tugas sintetis","reward":100,"quota":1,"timeLimitMinutes":60}');
 perform set_config('request.jwt.claim.sub',worker,true);
 perform public.report_content('gig',task,'Spam','Uji laporan');
 select id into strict report from public.content_reports where target=task;
 begin
  perform public.moderate_content('gig',task,true,report);
  raise exception 'Self review';
 exception when raise_exception then if sqlerrm <> 'Admin required' then raise; end if; end;
 perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000043',true);
 perform public.moderate_content('gig',task,true,report);
 perform public.moderation_dashboard();
 perform set_config('request.jwt.claim.sub',company,true);
 if exists(select from public.content_reports where id=report) then raise exception 'Report exposed'; end if;
 begin
  perform public.toggle_task(task,true);
  raise exception 'Republished';
 exception when check_violation then null; end;
 perform set_config('request.jwt.claim.sub',worker,true);
 if exists(select from public.task_feed() where id=task) then raise exception 'Still visible'; end if;
end;
$$;
rollback;
