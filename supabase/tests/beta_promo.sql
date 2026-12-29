begin;
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
select ('00000000-0000-4000-8000-0000000000'||i)::uuid,'flow'||i||'@example.invalid',now(),
  jsonb_build_object('role',case when i in (92,93) then 'employer' else 'job_seeker' end,'phone','081234567890')
from generate_series(91,94) i;
update public.profiles set role='admin' where id='00000000-0000-4000-8000-000000000094';
insert into nyambi_private.beta_promo_config values(true) on conflict do nothing;
set local role authenticated;
do $$
declare
  s jsonb;
begin
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000092',true);
  begin
    perform public.beta_promo('earn','employer');
    raise exception 'Employer was allowed';
  exception when others then if sqlerrm <> 'Worker required' then raise; end if; end;
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000091',true);
  perform public.beta_promo('read','init-user','{"points":10}');
  perform public.beta_promo('read','read-again','{"points":50}');
  perform public.beta_promo('redeem','test-cv-1');
  perform public.beta_promo('export','test-pdf');
  for i in 1..5 loop
    s := public.beta_promo('earn','test-earn-'||i);
    if (s->>'points')::integer<>i*10 then raise exception 'Unexpected points'; end if;
  end loop;
  perform public.beta_promo('earn','test-earn-5');
  begin
    perform public.beta_promo('earn','test-earn-6');
    raise exception 'Daily limit ignored';
  exception when others then if sqlerrm <> 'Daily limit' then raise; end if; end;
  begin
    perform public.beta_promo('boost','no-service');
    raise exception 'Missing service';
  exception when others then if sqlerrm <> 'Service required' then raise; end if; end;
  perform public.save_profile_fields('{"name":"Uji","noExperience":true,"skillRatings":[{"name":"Desain"}],
    "education":[{"sekolah":"Sekolah","jurusan":"Seni","lulus":"2020"}],
    "portfolios":[{"title":"Logo","url":"https://example.invalid/art","id":"work",
    "description":"","mediaKind":"link","createdAt":"2026-01-01"}]}');
  perform public.publish_project('Logo','Desain logo perusahaan',10000,2,1);
  perform public.beta_promo('boost','test-boost');
  s := public.beta_promo('boost','test-boost');
  if (s->>'points')::integer<>0 or (s->>'credits')::integer<>0 or (s->>'views')::integer<>5
    or not exists(select from public.current_freelancer_boost() where price=0 and expires_at-starts_at=interval '24 hours')
    or exists(select from public.sim_entries where account=auth.uid())
    then raise exception 'Incorrect promo receipt'; end if;
  begin
    perform public.beta_promo('boost','test-new');
    raise exception 'Overspending';
  exception when others then if sqlerrm <> 'Insufficient points' then raise; end if; end;
end;
$$;
reset role;
update public.freelancer_boosts set starts_at=now() where worker='00000000-0000-4000-8000-000000000091';
set local role authenticated;
do $$
begin
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000092',true);
  if not exists(select from public.boosted_freelancer_authors() where author='00000000-0000-4000-8000-000000000091')
    then raise exception 'Boost missing from employer search'; end if;
end;
$$;
rollback;
