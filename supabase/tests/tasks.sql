begin;
insert into auth.users (id,raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000008'||i)::uuid,
 jsonb_build_object('role',case when i <= 2 then 'employer' else 'job_seeker' end)
from generate_series(1,4) i;
insert into public.profile_images(id,owner_id,purpose,asset_id,public_id,version,delivery)
values('00000000-0000-4000-8000-000000000080','00000000-0000-4000-8000-000000000083','proof','fixture','fixture',1,'authenticated');

set local role authenticated;
do $$
declare
  company text := '00000000-0000-4000-8000-000000000081';
  worker text := '00000000-0000-4000-8000-000000000083';
  task uuid;
begin
  perform set_config('request.jwt.claim.sub',company,true);
  if exists(select from public.sim_entries where account=company::uuid) then raise exception 'Unexpected starting balance'; end if;
  perform public.simulate_wallet('fixture','{"kind":"topup","amount":12500000,"method":"QRIS"}');
  task := public.post_task('{"title":"Uji","employerName":"Uji","platform":"other","steps":["uji"],
    "proofRequired":"gambar","description":"Tugas sintetis","reward":100,"quota":1,"timeLimitMinutes":60}');
  perform set_config('request.jwt.claim.sub',worker,true);
  perform public.claim_task(task);
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000084',true);
  if exists(select from public.task_claims where task_id = task) then raise exception 'Leak'; end if;
  begin
    perform public.claim_task(task);
    raise exception 'Over quota';
  exception when raise_exception then if sqlerrm <> 'Full' then raise; end if; end;
  perform set_config('request.jwt.claim.sub',worker,true);
  perform public.submit_proof(task,'00000000-0000-4000-8000-000000000080');
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000082',true);
  begin
    perform public.review_proof(task,worker::uuid,true);
    raise exception 'Foreign approval';
  exception when no_data_found then null; end;
  perform set_config('request.jwt.claim.sub',company,true);
  perform public.review_proof(task,worker::uuid,true);
  begin
    perform public.review_proof(task,worker::uuid,true);
    raise exception 'Duplicate approval';
  exception when raise_exception then if sqlerrm <> 'Proof unavailable' then raise; end if; end;
  perform set_config('request.jwt.claim.sub',worker,true);
  if (select sum(amount) from public.task_payments where task_id = task) is distinct from 100
    or (select remaining from public.task_feed() where id = task) is distinct from 0 then raise exception 'Settlement'; end if;
end;
$$;
rollback;
