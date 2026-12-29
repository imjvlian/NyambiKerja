begin;
insert into auth.users(id,raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000005'||i)::uuid,
 jsonb_build_object('role',case when i=1 then 'employer' else 'job_seeker' end)
from generate_series(1,3) i;
update public.profiles set role='admin' where id='00000000-0000-4000-8000-000000000053';
insert into public.sim_entries(account,operation,kind,delta,description)
values ('00000000-0000-4000-8000-000000000051','fixture','topup',12500000,'Fixture');
insert into public.sim_entries(account,operation,kind,delta,description)
values ('00000000-0000-4000-8000-000000000052','fixture','topup',65000,'Fixture');
do $$
declare oid uuid;
begin
 insert into public.sandbox_orders(account,request_id,amount)
 values ('00000000-0000-4000-8000-000000000052','fixture-order',10000) returning id into oid;
 update public.sandbox_orders set state='paid',provider_id='fixture' where id=oid and state='pending';
 update public.sandbox_orders set state='paid',provider_id='fixture' where id=oid and state='pending';
 if (select count(*) from public.sim_entries where operation='snap:'||oid)<>1 then raise exception 'Wrong credits'; end if;
end;
$$;
set local role authenticated;
do $$
declare
 company text := '00000000-0000-4000-8000-000000000051';
 worker text := '00000000-0000-4000-8000-000000000052';
 job public.jobs;
 tx uuid;
begin
 perform set_config('request.jwt.claim.sub',company,true);


 job := public.save_job('{"title":"QA","company":"Uji","location":"Jakarta","deadline":"2099-01-01",
    "description":"Data sintetis","category":"Teknologi","salary":100,"salaryType":"bulan",
    "jobType":"full_time","workMode":"Remote","minimumEducation":"S1","experience":"Tanpa pengalaman",
    "requirements":[],"benefits":[]}');
 perform public.simulate_wallet('boost1',jsonb_build_object('kind','boost','job',job.id,'plan','boost-3','reach','national'));
 if (select sum(delta) from public.sim_entries)<>12475000 then raise exception 'Boost charge'; end if;
 perform set_config('request.jwt.claim.sub',worker,true);




 begin
   perform public.simulate_wallet('test','{"kind":"topup","amount":10000,"method":"QRIS"}');
   raise exception 'Direct credit accepted';
 exception when raise_exception then if sqlerrm <> 'Unsupported operation' then raise; end if; end;
 perform public.simulate_wallet('test','{"kind":"ad","ad":"ad-1"}');
 perform public.simulate_wallet('other','{"kind":"ad","ad":"ad-1"}');
 tx := public.simulate_wallet('w','{"kind":"withdraw","amount":30000,"target":"DANA •••• 0000"}');
 if (select sum(delta) from public.sim_entries)<>45100 then raise exception 'Wrong balance'; end if;
 begin
   perform public.simulate_wallet('w2','{"kind":"withdraw","amount":50000,"target":"DANA •••• 0000"}');
   raise exception 'Overdraft';
 exception when raise_exception then if sqlerrm <> 'Invalid balance' then raise; end if; end;
 begin
   perform public.resolve_sim_withdrawal(tx,true);
   raise exception 'Self review';
 exception when raise_exception then if sqlerrm <> 'Admin required' then raise; end if; end;
 perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000053',true);
 perform public.resolve_sim_withdrawal(tx,false,'Pengajuan ganda');
 begin
   perform public.resolve_sim_withdrawal(tx,false,'Pengajuan ganda');
   raise exception 'Double refund';
 exception when no_data_found then null; end;
 perform set_config('request.jwt.claim.sub',worker,true);
 if (select sum(delta) from public.sim_entries)<>75100 then raise exception 'Refund failed'; end if;
end;
$$;
rollback;
