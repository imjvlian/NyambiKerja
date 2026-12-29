begin;
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000002'||i)::uuid,'boost'||i||'@example.invalid',now(),
  jsonb_build_object('role',case when i=2 then 'employer' else 'job_seeker' end,'phone','081234567890')
from generate_series(1,3) i;
insert into public.freelancer_boost_plans(id,name,days,price,active)
values ('fixture-buy','Test',363,5000,true),('fixture-off','Off',362,5000,false);
insert into public.sim_entries(account,operation,kind,delta,description)
values ('00000000-0000-4000-8000-000000000021','balance','topup',5000,'Test');

set local role authenticated;
do $$
declare
  worker text := '00000000-0000-4000-8000-000000000021';
  other_worker text := '00000000-0000-4000-8000-000000000023';
  receipt public.freelancer_boosts;
  fields jsonb := '{"name":"Uji","noExperience":true,"skillRatings":[{"name":"Desain"}],
    "education":[{"sekolah":"Sekolah","jurusan":"Seni","lulus":"2020"}]}';
  work jsonb := '{"portfolios":[{"title":"Desain","url":"https://example.invalid/art","id":"work",
    "description":"","mediaKind":"link","createdAt":"2026-01-01"}]}';
begin
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000022',true);
  begin
    perform public.buy_freelancer_boost('request-1','fixture-buy',5000,363);
    raise exception 'Employer charged';
  exception when raise_exception then if sqlerrm <> 'Worker required' then raise; end if; end;
  perform set_config('request.jwt.claim.sub',worker,true);
  begin
    perform public.buy_freelancer_boost('request-1','fixture-off',5000,362);
    raise exception 'Inactive plan';
  exception when raise_exception then if sqlerrm <> 'Plan changed' then raise; end if; end;
  begin
    perform public.buy_freelancer_boost('request-1','fixture-buy',4000,363);
    raise exception 'Stale price';
  exception when raise_exception then if sqlerrm <> 'Plan changed' then raise; end if; end;
  begin
    perform public.buy_freelancer_boost('request-1','fixture-buy',5000,363);
    raise exception 'Missing profile';
  exception when raise_exception then if sqlerrm <> 'Incomplete profile' then raise; end if; end;
  perform public.save_profile_fields(fields);
  begin
    perform public.buy_freelancer_boost('request-1','fixture-buy',5000,363);
    raise exception 'Missing work';
  exception when raise_exception then if sqlerrm <> 'Portfolio required' then raise; end if; end;
  perform public.save_profile_fields(work);
  receipt := public.buy_freelancer_boost('request-1','fixture-buy',5000,363);
  if receipt.expires_at-receipt.starts_at <> interval '363 days'
    or (public.buy_freelancer_boost('request-1','fixture-buy',5000,363)).id is distinct from receipt.id
    or (select id from public.current_freelancer_boost()) is distinct from receipt.id
    then raise exception 'Incorrect receipt'; end if;
  begin
    perform public.buy_freelancer_boost('request-2','fixture-buy',5000,363);
    raise exception 'Overlapping boost';
  exception when raise_exception then if sqlerrm <> 'Boost active' then raise; end if; end;
  if (select sum(delta) from public.sim_entries where account=auth.uid()) is distinct from 0
    or (select count(*) from public.sim_entries where account=auth.uid() and kind='boost')<>1
    then raise exception 'Expected exactly one charge'; end if;
  perform set_config('request.jwt.claim.sub',other_worker,true);
  perform public.save_profile_fields(fields||work);
  if exists(select from public.freelancer_boosts where id=receipt.id) then raise exception 'Foreign receipt'; end if;
  begin
    perform public.buy_freelancer_boost('request-1','fixture-buy',5000,363);
    raise exception 'Missing balance';
  exception when raise_exception then if sqlerrm <> 'Insufficient balance' then raise; end if; end;
  if exists(select from public.sim_entries where account=auth.uid()) then raise exception 'Unexpected charge'; end if;
end;
$$;
rollback;
