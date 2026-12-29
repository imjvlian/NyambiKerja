begin;
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
select ('00000000-0000-4000-8000-0000000000'||i)::uuid,'flow'||i||'@example.invalid',now(),
  jsonb_build_object('role',case when i in (92,93) then 'employer' else 'job_seeker' end,'phone','081234567890')
from generate_series(91,94) i;
update public.profiles set role='admin' where id='00000000-0000-4000-8000-000000000094';
insert into public.freelancer_boost_plans(id,name,days,price) values ('fixture-flow','Flow',352,5000);
insert into public.sim_entries(account,operation,kind,delta,description)
values ('00000000-0000-4000-8000-000000000091','balance','topup',12000,'Test');

set local role authenticated;
do $$
begin
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000091',true);
  perform public.save_profile_fields('{"name":"Uji","noExperience":true,"skillRatings":[{"name":"Desain"}],
    "education":[{"sekolah":"Sekolah","jurusan":"Seni","lulus":"2020"}],
    "portfolios":[{"title":"Logo","url":"https://example.invalid/art","id":"work",
    "description":"","mediaKind":"link","createdAt":"2026-01-01"}]}');
  perform public.publish_project('Logo','Desain logo perusahaan',10000,2,1);
  perform public.buy_freelancer_boost('flow-first','fixture-flow',5000,352);
end;
$$;

-- Purchase uses clock_timestamp(), while now() stays fixed throughout this rollback test.
reset role;
update public.freelancer_boosts set starts_at=now(),expires_at=now()+interval '352 days'
  where worker='00000000-0000-4000-8000-000000000091' and request_id='flow-first';
set local role authenticated;
do $$
declare
  owner_id uuid := '00000000-0000-4000-8000-000000000091';
  service uuid;
begin
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000094',true);
  perform public.admin_update_boost_plan('fixture-flow',7000,false);
  if not exists(select from public.admin_boost_plans() where id='fixture-flow' and not active
    and price=7000 and purchases=1 and running=1 and revenue=5000)
    then raise exception 'Repricing affected existing purchase'; end if;

  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000092',true);
  select p.id into strict service from public.project_posts p
    join public.boosted_freelancer_authors() b on b.author=p.author where p.author=owner_id;
  if exists(select from public.freelancer_boosts where worker=owner_id)
    then raise exception 'Employer read another account receipt'; end if;
  perform public.record_boost_event(service,'impression');
  perform public.record_boost_event(service,'impression');
  perform public.record_boost_event(service,'profile');
  perform public.record_boost_event(service,'chat');
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000093',true);
  perform public.record_boost_event(service,'impression');
  if not exists(select from public.my_boost_stats() where impressions=0 and visits=0 and chats=0)
    then raise exception 'Employer read worker statistics'; end if;
  perform set_config('request.jwt.claim.sub',owner_id::text,true);
  if not exists(select from public.my_boost_stats() where impressions=2 and visits=1 and chats=1)
    then raise exception 'Incorrect unique visitor counts'; end if;
end;
$$;

reset role;
update public.freelancer_boosts set starts_at=now()-interval '352 days',expires_at=now()
  where worker='00000000-0000-4000-8000-000000000091' and request_id='flow-first';
set local role authenticated;
do $$
declare
  owner_id uuid := '00000000-0000-4000-8000-000000000091';
begin
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000093',true);
  if exists(select from public.boosted_freelancer_authors() where author=owner_id)
    then raise exception 'Expired promotion still visible'; end if;
  perform public.record_boost_event((select id from public.project_posts where author=owner_id),'chat');
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000094',true);
  if not exists(select from public.admin_boost_plans() where id='fixture-flow' and running=0 and revenue=5000)
    then raise exception 'Incorrect expired campaign aggregate'; end if;
  perform public.admin_update_boost_plan('fixture-flow',7000,true);
  perform set_config('request.jwt.claim.sub',owner_id::text,true);
  if exists(select from public.current_freelancer_boost())
    or not exists(select from public.my_boost_stats() where impressions=2 and visits=1 and chats=1)
    then raise exception 'Incorrect worker state after expiry'; end if;
  begin
    perform public.buy_freelancer_boost('flow-next','fixture-flow',5000,352);
    raise exception 'Purchased at stale price';
  exception when raise_exception then if sqlerrm <> 'Plan changed' then raise; end if; end;
  perform public.buy_freelancer_boost('flow-next','fixture-flow',7000,352);
  if (select sum(delta) from public.sim_entries where account=owner_id) is distinct from 0
    then raise exception 'Incorrect final balance'; end if;
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000094',true);
  if not exists(select from public.admin_boost_plans() where id='fixture-flow' and purchases=2 and revenue=12000)
    then raise exception 'Incorrect total after renewal'; end if;
end;
$$;
rollback;
