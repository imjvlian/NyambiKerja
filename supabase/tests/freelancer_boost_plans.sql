begin;
insert into auth.users(id,raw_user_meta_data)
  values ('00000000-0000-4000-8000-000000000031','{"role":"job_seeker"}');
insert into public.freelancer_boost_plans(id,name,days,price,active)
  values ('fixture','Uji',364,5000,false);
set local role authenticated;
do $$
begin
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000031',true);
  if exists(select from public.freelancer_boost_plans where id='fixture') then raise exception 'Inactive plan visible'; end if;
  if (select count(*) from public.freelancer_boost_plans where id in ('starter','popular','pro','premium')) <> 4
    then raise exception 'Expected four active plans'; end if;
  if exists(select from public.sim_entries where account=auth.uid()) then raise exception 'Unexpected debit'; end if;
end;
$$;
rollback;
