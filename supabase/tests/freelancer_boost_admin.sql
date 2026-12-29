begin;
insert into auth.users(id,raw_user_meta_data)
select ('00000000-0000-4000-8000-0000000000'||i)::uuid,jsonb_build_object('role','job_seeker')
from generate_series(81,84) i;
update public.profiles set role='admin' where id='00000000-0000-4000-8000-000000000081';
insert into public.freelancer_boost_plans(id,name,days,price,active) values
  ('fixture-admin','Test',350,5000,true),('fixture-empty','Empty',351,4000,false);

with debits as (
  insert into public.sim_entries(account,operation,kind,delta,description)
  select ('00000000-0000-4000-8000-0000000000'||i)::uuid,'fixture-admin','boost',-i*100,'Test'
    from generate_series(82,84) i returning id,account,delta
)
insert into public.freelancer_boosts(worker,request_id,plan_id,plan_name,price,days,starts_at,expires_at,entry_id)
select account,'fixture-admin','fixture-admin','Test',-delta,350,starts,starts+interval '350 days',id
from (
  select *,case delta when -8200 then now()-interval '350 days'
    when -8300 then now() else now()+interval '1 day' end as starts
  from debits
) fixture;

set local role authenticated;
do $$
begin
  if has_function_privilege('anon','public.admin_boost_plans()','execute')
    or has_function_privilege('anon','public.admin_update_boost_plan(text,integer,boolean)','execute')
    then raise exception 'Anonymous access'; end if;
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000082',true);
  begin
    perform public.admin_boost_plans();
    raise exception 'Worker read dashboard';
  exception when raise_exception then if sqlerrm <> 'Admin required' then raise; end if; end;
  begin
    perform public.admin_update_boost_plan('fixture-admin',6000,false);
    raise exception 'Worker changed price';
  exception when raise_exception then if sqlerrm <> 'Admin required' then raise; end if; end;

  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000081',true);
  begin
    perform public.admin_update_boost_plan('fixture-admin',0,true);
    raise exception 'Zero price';
  exception when raise_exception then if sqlerrm <> 'Invalid plan' then raise; end if; end;
  begin
    perform public.admin_update_boost_plan('fixture-admin',5000,null);
    raise exception 'Missing status';
  exception when raise_exception then if sqlerrm <> 'Invalid plan' then raise; end if; end;
  begin
    perform public.admin_update_boost_plan('',1000,true);
    raise exception 'Unknown package';
  exception when raise_exception then if sqlerrm <> 'Plan not found' then raise; end if; end;
  perform public.admin_update_boost_plan('fixture-admin',7000,false);
  if not exists(select from public.admin_boost_plans() where id='fixture-admin' and not active
    and price=7000 and purchases=3 and running=1 and revenue=24900)
    then raise exception 'Incorrect aggregate after price change'; end if;
  if not exists(select from public.admin_boost_plans() where id='fixture-empty' and not active
    and purchases=0 and running=0 and revenue=0)
    then raise exception 'Empty plan missing'; end if;
  perform public.admin_update_boost_plan('fixture-empty',9000,true);
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000082',true);
  if exists(select from public.freelancer_boost_plans where id='fixture-admin')
    or not exists(select from public.freelancer_boost_plans where id='fixture-empty' and price=9000)
    then raise exception 'Catalog visibility mismatch'; end if;
end;
$$;
rollback;
