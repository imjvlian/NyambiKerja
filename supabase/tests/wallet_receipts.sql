begin;
-- Roll back the transport replacement and all synthetic transactions together.
create temporary table captured(payload jsonb);
create or replace function nyambi_private.brevo_send(payload jsonb) returns int
language plpgsql set search_path='' as $$
begin
  insert into pg_temp.captured values ($1);
  return coalesce(current_setting('test.brevo_code',true)::int,201);
end;
$$;
do $$
declare
  worker uuid:=gen_random_uuid();
  employer uuid:=gen_random_uuid();
  purchase uuid:=gen_random_uuid();
  withdrawal uuid:=gen_random_uuid();
  email1 text:=worker||'@example.invalid';
  email2 text:=employer||'@example.invalid';
  msg jsonb;
begin
  perform pg_advisory_xact_lock(61230010000);
  if has_table_privilege('authenticated','nyambi_private.wallet_receipts','SELECT')
     or has_function_privilege('anon','nyambi_private.brevo_send(jsonb)','EXECUTE')
     or has_function_privilege('authenticated','nyambi_private.send_receipt()','EXECUTE')
  then raise exception 'Unexpected access'; end if;
  update nyambi_private.wallet_receipts set due=now()+interval '1 day' where state='pending';
  update nyambi_private.receipt_settings set enabled=false;
  insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
    (worker,email1,now(),'{"role":"job_seeker"}'),(employer,email2,now(),'{"role":"employer"}');
  insert into public.sim_entries(account,operation,kind,delta,description)
    values(worker,'before','task',1000,'before');
  update nyambi_private.receipt_settings set enabled=true;
  insert into public.sandbox_orders(id,account,request_id,amount)
    values(purchase,worker,purchase::text,10000),(gen_random_uuid(),worker,'failed-order',10000);
  update public.sandbox_orders set state='failed' where account=worker and request_id='failed-order';
  perform nyambi_private.send_receipt();
  if exists(select from pg_temp.captured) then raise exception 'Premature email'; end if;
  update public.sandbox_orders set state='paid',provider_id=purchase::text where id=purchase;
  perform nyambi_private.send_receipt();
  select payload into strict msg from pg_temp.captured;
  if msg#>>'{to,0,email}' is distinct from email1 or msg#>>'{sender,email}' is distinct from 'noreply@nyambikerja.my.id'
    or msg#>>'{replyTo,email}' is distinct from 'help@nyambikerja.my.id'
    or msg->>'textContent' not like '%Isi saldo · Rp10.000%WIB%NK-%-S%'
  then raise exception 'Wrong top-up message'; end if;
  insert into public.sim_entries(account,operation,kind,delta,description) values
    (worker,'income','task',5000,'PRIVATE'),(employer,'expense','task',-5000,'PRIVATE'),
    (employer,'boost:1','boost',-1000,'PRIVATE'),(worker,'freelancer:1','boost',-2000,'PRIVATE');
  insert into public.sim_entries(id,account,operation,kind,delta,description,status,destination)
    values(withdrawal,worker,'withdraw','withdraw',-5000,'PRIVATE','pending','PRIVATE');
  for i in 1..5 loop perform nyambi_private.send_receipt(); end loop;
  update public.sim_entries set status='rejected',reviewed=now() where id=withdrawal;
  update public.sim_entries set status='rejected' where id=withdrawal;
  insert into public.sim_entries(account,operation,kind,delta,description) values(worker,'refund','refund',5000,'PRIVATE');
  for i in 1..3 loop perform nyambi_private.send_receipt(); end loop;
  if (select count(*) from pg_temp.captured)<>8
     or (select count(*) from pg_temp.captured where payload#>>'{to,0,email}'=email2)<>2
     or exists(select from pg_temp.captured where payload::text like '%PRIVATE%')
     or not exists(select from pg_temp.captured where payload->>'textContent' like '%Dana ditahan%'||withdrawal||'-P%')
     or not exists(select from pg_temp.captured where payload->>'textContent' like '%Ditolak%'||withdrawal||'-R%')
     or not exists(select from pg_temp.captured where payload->>'textContent' like '%Dikembalikan%')
  then raise exception 'Wrong receipt or duplicate'; end if;
  insert into public.sim_entries(account,operation,kind,delta,description,status)
    values(worker,'withdraw2','withdraw',-5000,'PRIVATE','pending') returning id into withdrawal;
  update public.sim_entries set status='approved',reviewed=now() where id=withdrawal;
  update auth.users set email_confirmed_at=null where id=employer;
  insert into public.sim_entries(account,operation,kind,delta,description)
    values(employer,'unverified','task',-2000,'PRIVATE');
  for i in 1..3 loop perform nyambi_private.send_receipt(); end loop;
  if (select count(*) from pg_temp.captured)<>9 or not exists(
    select from pg_temp.captured where payload->>'textContent' like '%Dana keluar%'||withdrawal||'-S%')
  then raise exception 'Stale pending status or unverified recipient'; end if;
  perform set_config('test.brevo_code','429',true);
  insert into public.sim_entries(account,operation,kind,delta,description)
    values(worker,'retry','task',2000,'PRIVATE') returning id into purchase;
  perform nyambi_private.send_receipt();
  if not exists(select from nyambi_private.wallet_receipts where entry_id=purchase and state='pending' and due>now())
  then raise exception 'Missing backoff'; end if;
  update nyambi_private.wallet_receipts set due=now() where entry_id=purchase;
  perform set_config('test.brevo_code','0',true);
  perform nyambi_private.send_receipt();
  if not exists(select from nyambi_private.wallet_receipts where entry_id=purchase and state='unknown' and attempts=2)
  then raise exception 'Ambiguous result'; end if;
end;
$$;
rollback;
