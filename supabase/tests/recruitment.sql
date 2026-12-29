begin;
insert into auth.users (id,email,raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000009'||i)::uuid,'test'||i||'@example.invalid',
  jsonb_build_object('role',case when i<=2 then 'employer' else 'job_seeker' end)
from generate_series(1,4) i;

set local role authenticated;
do $$
declare
  first_company text := '00000000-0000-4000-8000-000000000091';
  other_company text := '00000000-0000-4000-8000-000000000092';
  worker text := '00000000-0000-4000-8000-000000000093';
  other_worker text := '00000000-0000-4000-8000-000000000094';
  job public.jobs;
  application public.submissions;
  room uuid;
  data jsonb := '{"title":"QA","company":"Uji","location":"Jakarta","deadline":"2099-01-01",
    "description":"Data sintetis","category":"Teknologi","salary":100,"salaryType":"bulan",
    "jobType":"full_time","workMode":"Remote","minimumEducation":"S1","experience":"Tanpa pengalaman",
    "requirements":[],"benefits":[]}';
begin
  perform set_config('request.jwt.claim.sub',first_company,true);
  job := public.save_job(data);
  perform public.set_job_active(job.id,false);
  perform set_config('request.jwt.claim.sub',worker,true);
  if exists(select from public.jobs where id=job.id) then raise exception 'Hidden job'; end if;
  begin
    perform public.submit_job(job.id,'test');
    raise exception 'Closed job accepted';
  exception when no_data_found then null; end;
  perform set_config('request.jwt.claim.sub',other_company,true);
  begin
    perform public.set_job_active(job.id,true);
    raise exception 'Foreign update';
  exception when no_data_found then null; end;
  perform set_config('request.jwt.claim.sub',first_company,true);
  perform public.set_job_active(job.id,true);
  perform set_config('request.jwt.claim.sub',worker,true);
  application := public.submit_job(job.id,'uji');
  room := public.open_conversation('job',job.id);
  perform public.send_chat(room,'worker-1','Pesan uji lamaran');
  begin
    perform public.submit_job(job.id,'test');
    raise exception 'Duplicate';
  exception when unique_violation then null; end;
  foreach other_worker in array array[other_worker,other_company] loop
    perform set_config('request.jwt.claim.sub',other_worker,true);
    if exists(select from public.submissions where id=application.id) then raise exception 'Foreign submission'; end if;
  end loop;
  perform set_config('request.jwt.claim.sub',first_company,true);
  perform public.advance_submission(application.id,0,'{"type":"viewed"}');
  if public.open_conversation('submission',application.id) is distinct from room then
    raise exception 'Job and submission opened different conversations';
  end if;
  perform public.read_chat(room,1);
  perform public.send_chat(room,'company-1','Undangan uji');
  begin
    perform public.advance_submission(application.id,0,'{"type":"rejected"}');
    raise exception 'Stale change';
  exception when raise_exception then if sqlerrm <> 'Stage changed' then raise; end if; end;
  perform public.advance_submission(application.id,1,'{"type":"invited","interview":{"at":4070908800000,"venue":"Daring"}}');
  perform set_config('request.jwt.claim.sub',worker,true);
  perform public.advance_submission(application.id,2,'{"type":"confirmed"}');
  if (select count(*) from public.chat_messages where conversation=room) <> 2 then
    raise exception 'Missing recruitment messages';
  end if;
  perform public.read_chat(room,2);
  perform set_config('request.jwt.claim.sub',first_company,true);
  perform public.advance_submission(application.id,3,'{"type":"offered","offer":{"startDate":"01/01/2099","salary":100,"terms":"uji"}}');
  perform set_config('request.jwt.claim.sub',worker,true);
  application := public.advance_submission(application.id,4,'{"type":"hired"}');
  if public.open_conversation('job',job.id) is distinct from room then raise exception 'Lost chat after hire'; end if;
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000094',true);
  perform public.advance_submission((public.submit_job(job.id,'withdraw')).id,0,'{"type":"withdrawn"}');
  perform set_config('request.jwt.claim.sub',first_company,true);
  if (select count(*) from public.submissions where job_id=job.id) <> 1 then raise exception 'Withdrawal privacy'; end if;
  if application.payload#>>'{events,-1,stage}' is distinct from 'hired' then raise exception 'Timeline'; end if;
end;
$$;
rollback;
