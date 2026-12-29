begin;
-- 31 employer, 32 current (two services), 33 expired, 34 future, 35 closed, 36 organic.
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
select ('00000000-0000-4000-8000-0000000000'||i)::uuid,'search'||i||'@example.invalid',now(),
  jsonb_build_object('role',case when i=31 then 'employer' else 'job_seeker' end,'phone','081234567890')
from generate_series(31,36) i;

insert into public.project_posts(author,side,author_name,title,scope,price,days,revisions,active)
select ('00000000-0000-4000-8000-0000000000'||i)::uuid,'worker','Test','Logo','Desain logo',10000,2,1,i<>35
from unnest(array[32,32,33,34,35,36]) i;

with debits as (
  insert into public.sim_entries(account,operation,kind,delta,description)
  select ('00000000-0000-4000-8000-0000000000'||i)::uuid,'fixture-search','boost',-5000,'Test'
  from generate_series(32,35) i returning id,account
)
insert into public.freelancer_boosts(worker,request_id,plan_id,plan_name,price,days,starts_at,expires_at,entry_id)
select account,'fixture-search','starter','Starter',5000,1,starts,starts+interval '1 day',id
from (
  select *,case right(account::text,2)
    when '33' then now()-interval '1 day'
    when '34' then now()+interval '1 day'
    else now() end as starts
  from debits
) fixture;

set local role authenticated;
do $$
begin
  if has_function_privilege('anon','public.boosted_freelancer_authors()','execute')
    then raise exception 'Anonymous access'; end if;
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000032',true);
  if exists(select from public.boosted_freelancer_authors())
    then raise exception 'Workers cannot list promotions'; end if;
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000034',true);
  if exists(select from public.current_freelancer_boost())
    or exists(select from public.boost_search_window() where cardinality(authors)>0)
    then raise exception 'Future boost or worker access'; end if;
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000031',true);
  if not exists(select from public.boost_search_window()
    where refresh_ms between 1 and 900000 and slot=floor(extract(epoch from now())/900)
    and '00000000-0000-4000-8000-000000000032'=any(authors))
    then raise exception 'Incorrect search window'; end if;
  if (select array_agg(author) from public.boosted_freelancer_authors()
      where author between '00000000-0000-4000-8000-000000000031' and '00000000-0000-4000-8000-000000000036')
      is distinct from array['00000000-0000-4000-8000-000000000032'::uuid]
    then raise exception 'Expected only one active promoted author'; end if;
  if exists(select from public.freelancer_boosts)
    then raise exception 'Employer can see private receipts'; end if;
end;
$$;
rollback;
