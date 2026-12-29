begin;
-- 41 and 42 employers, 43 promoted worker, 44 expired worker, 45 organic worker.
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
select ('00000000-0000-4000-8000-0000000000'||i)::uuid,'stats'||i||'@example.invalid',now(),
  jsonb_build_object('role',case when i<43 then 'employer' else 'job_seeker' end,'phone','081234567890')
from generate_series(41,45) i;

insert into public.project_posts(id,author,side,author_name,title,scope,price,days,revisions,active)
select ('00000000-0000-4000-8000-0000000001'||i)::uuid,
       ('00000000-0000-4000-8000-0000000000'||worker)::uuid,
       'worker','Test','Logo','Desain logo',10000,2,1,i<>47
from (values (43,43),(44,44),(45,45),(46,43),(47,43)) posts(i,worker);

with debits as (
  insert into public.sim_entries(account,operation,kind,delta,description)
  select ('00000000-0000-4000-8000-0000000000'||worker)::uuid,op,'boost',-5000,'Test'
  from (values (43,'current'),(43,'past'),(44,'expired')) fixtures(worker,op)
  returning id,account,operation
)
insert into public.freelancer_boosts(worker,request_id,plan_id,plan_name,price,days,starts_at,expires_at,entry_id)
select account,operation,'popular','Popular',5000,3,starts,starts+interval '3 days',id
from (select *,case when operation='current' then now()-interval '1 day'
                    else now()-interval '4 days' end starts from debits) fixture;

-- Yesterday's impression and a previous campaign count toward lifetime totals.
insert into public.freelancer_boost_events(boost_id,viewer,kind,day_utc)
select id,'00000000-0000-4000-8000-000000000041',case when request_id='past' then 'chat' else 'impression' end,
       (now() at time zone 'UTC')::date-case when request_id='past' then 2 else 1 end
from public.freelancer_boosts where worker='00000000-0000-4000-8000-000000000043';

set local role authenticated;
do $$
declare
  post uuid := '00000000-0000-4000-8000-000000000143';
  worker text := '00000000-0000-4000-8000-000000000043';
begin
  if has_function_privilege('anon','public.record_boost_event(uuid,text)','execute')
    or has_function_privilege('anon','public.my_boost_stats()','execute')
    or has_table_privilege('authenticated','public.freelancer_boost_events','select,insert,update,delete')
    then raise exception 'Events must remain private'; end if;

  perform set_config('request.jwt.claim.sub',worker,true);
  perform public.record_boost_event(post,'chat');
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000041',true);
  perform public.record_boost_event(post,'impression');
  perform public.record_boost_event(post,'impression');
  perform public.record_boost_event('00000000-0000-4000-8000-000000000146','impression');
  perform public.record_boost_event(post,'profile');
  perform public.record_boost_event(post,'chat');
  perform public.record_boost_event(post,'unknown');
  perform public.record_boost_event('00000000-0000-4000-8000-000000000144','chat');
  perform public.record_boost_event('00000000-0000-4000-8000-000000000145','chat');
  if not exists(select from public.my_boost_stats() where impressions=0 and visits=0 and chats=0)
    then raise exception 'Employer can read worker totals'; end if;

  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000042',true);
  perform public.record_boost_event(post,'impression');
  perform public.record_boost_event('00000000-0000-4000-8000-000000000147','profile');
  perform set_config('request.jwt.claim.sub',worker,true);
  if not exists(select from public.my_boost_stats() where impressions=3 and visits=1 and chats=2)
    then raise exception 'Incorrect daily deduplication, eligibility or lifetime totals'; end if;
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000044',true);
  if not exists(select from public.my_boost_stats() where impressions=0 and visits=0 and chats=0)
    then raise exception 'Expired campaign counted or foreign totals leaked'; end if;
end;
$$;
rollback;
