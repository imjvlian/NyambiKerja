-- Simulation only. No bank details or payment provider.
create table public.sim_entries (
 id uuid primary key default gen_random_uuid(),
 account uuid not null references public.profiles on delete cascade,
 operation text not null check(length(operation) between 1 and 120),
 kind text not null check(kind in ('seed','task','ad','boost','topup','withdraw','refund')),
 delta bigint not null check(delta<>0),
 description text not null,
 destination text,
 method text,
 status text not null default 'approved' check(status in ('pending','approved','rejected')),
 created timestamptz not null default clock_timestamp(),
 reviewed timestamptz,
 reason text,
 unique(account,operation)
);
create table public.job_boosts(
 job_id uuid primary key references public.jobs on delete cascade,
 reach text not null check(reach in ('national','nearby','city')),
 expires timestamptz not null
);
alter table public.sim_entries enable row level security;
alter table public.job_boosts enable row level security;
revoke all on public.sim_entries,public.job_boosts from public,anon,authenticated;
grant select on public.sim_entries,public.job_boosts to authenticated;
create policy my_entries on public.sim_entries for select to authenticated
 using(account=auth.uid() or (kind='withdraw' and exists(select from public.profiles where id=auth.uid() and role='admin')));
create policy visible_boosts on public.job_boosts for select to authenticated
 using(expires>now() and exists(select from public.jobs j where j.id=job_id));

create function nyambi_private.seed_sim_wallet() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 if new.role in ('employer','job_seeker') then
   insert into public.sim_entries(account,operation,kind,delta,description)
   values(new.id,'seed','seed',case when new.role='employer' then 12500000 else 65000 end,'Saldo awal simulasi');
 end if;
 return new;
end;
$$;
create trigger seed_wallet after insert on public.profiles for each row execute function nyambi_private.seed_sim_wallet();
insert into public.sim_entries(account,operation,kind,delta,description)
 select id,'seed','seed',case when role='employer' then 12500000 else 65000 end,'Saldo awal simulasi'
 from public.profiles where role in ('employer','job_seeker');

create function nyambi_private.pay_task() returns trigger
language plpgsql security definer set search_path = '' as $$
declare label text; op text := 'task:'||new.task_id||':'||new.worker;
begin
 select payload->>'title' into strict label from public.tasks where id=new.task_id;
 insert into public.sim_entries(account,operation,kind,delta,description) values
 (new.employer,op,'task',-new.amount,'Pembayaran tugas · '||label),
 (new.worker,op,'task',new.amount,'Imbalan · '||label);
 return new;
end;
$$;
create trigger pay_task after insert on public.task_payments for each row execute function nyambi_private.pay_task();
insert into public.sim_entries(account,operation,kind,delta,description,created)
 select case when credit then p.worker else p.employer end,'task:'||p.task_id||':'||p.worker,'task',
 case when credit then p.amount else -p.amount end,'Tugas · '||(t.payload->>'title'),p.paid_at
 from public.task_payments p join public.tasks t on t.id=p.task_id cross join (values(true),(false)) sides(credit);

create or replace function nyambi_private.task_balance(actor uuid) returns bigint
language plpgsql set search_path = '' as $$
begin
 perform from public.profiles where id=actor and role='employer' for update;
 if not found then raise exception 'Employer required'; end if;
 return coalesce((select sum(delta) from public.sim_entries where account=actor),0);
end;
$$;

create function public.simulate_wallet(token text,action jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
 actor uuid := auth.uid();
 side text;
 op text := action->>'kind';
 ref text := op||':'||token;
 amount bigint;
 available bigint;
 label text;
 method_name text;
 dest text;
 target uuid;
 days int;
 area text := action->>'reach';
 item public.jobs;
 result uuid;
begin
 if token is null or token !~ '^[A-Za-z0-9-]{1,80}$' then raise exception 'Invalid operation'; end if;
 if op='boost' then
   target := (action->>'job')::uuid;
   select * into strict item from public.jobs where id=target and employer=actor for update;
 end if;
 select role into strict side from public.profiles where id=actor and role in ('job_seeker','employer') for update;
 if op='ad' then ref := 'ad:'||(action->>'ad'); end if;
 select id into result from public.sim_entries where account=actor and operation=ref;
 if found then return result; end if;
 select coalesce(sum(delta),0) into available from public.sim_entries where account=actor;
 if op in ('topup','withdraw') and action->>'amount' ~ '^[1-9][0-9]{0,11}$' then
   amount := (action->>'amount')::bigint;
   if op='topup' then
     label := 'Isi saldo simulasi';
     method_name := action->>'method';
     if method_name is null or method_name not in ('QRIS','Virtual Account','E-Wallet') then raise exception 'Invalid method'; end if;
   else
     dest := action->>'target';
     if dest is null or dest !~ '^(Bank BCA|Bank BRI|Bank BNI|DANA|OVO|GoPay) •••• [0-9]{4}$' or amount<10000
       then raise exception 'Invalid withdrawal'; end if;
     label := 'Penarikan saldo simulasi';
     amount := -amount;
   end if;
 elsif op='ad' and side='job_seeker' then
   amount := case action->>'ad' when 'ad-1' then 100 when 'ad-2' then 50 when 'ad-3' then 200 end;
   label := 'Imbalan iklan simulasi';
 elsif op='boost' and side='employer' and item.active and area in ('national','nearby','city') then
   days := case action->>'plan' when 'boost-3' then 3 when 'boost-7' then 7 when 'boost-30' then 30 end;
   if days is null or item.deadline < ((now() at time zone 'Asia/Jakarta')+make_interval(days=>days))::date
     or (area<>'national' and (item.payload->>'workMode'='Remote' or item.payload->>'location' ~* 'remote'))
     or exists(select from public.job_boosts where job_id=target and expires>now()) then raise exception 'Boost unavailable'; end if;
   amount := -round((case days when 3 then 25 when 7 then 75 else 150 end)*
     (case area when 'national' then 1 when 'nearby' then 0.8 else 0.6 end))*1000;
   label := 'Boost · '||(item.payload->>'title');
   insert into public.job_boosts(job_id,reach,expires) values(target,area,now()+make_interval(days=>days))
     on conflict(job_id) do update set reach=excluded.reach,expires=excluded.expires;
 else raise exception 'Invalid action'; end if;
 if amount is null or available+amount<0 or available+amount>900000000000000 then raise exception 'Invalid balance'; end if;
 insert into public.sim_entries(account,operation,kind,delta,description,destination,method,status)
 values(actor,ref,op,amount,label,dest,method_name,case when op='withdraw' then 'pending' else 'approved' end)
 returning id into result;
 return result;
end;
$$;

create function public.resolve_sim_withdrawal(target uuid,approve boolean,reason_text text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare entry public.sim_entries;
begin
 if not exists(select from public.profiles where id=auth.uid() and role='admin') then raise exception 'Admin required'; end if;
 if approve is null or (not approve and (reason_text is null or reason_text not in ('Tujuan tidak valid','Data tujuan tidak sesuai','Pengajuan ganda')))
   then raise exception 'Invalid decision'; end if;
 update public.sim_entries set reviewed=clock_timestamp(),reason=case when not approve then reason_text end,
 status=case when approve then 'approved' else 'rejected' end
 where id=target and kind='withdraw' and status='pending' returning * into strict entry;
 if not approve then
   insert into public.sim_entries(account,operation,kind,delta,description)
   values(entry.account,'refund:'||target,'refund',-entry.delta,'Pengembalian saldo simulasi');
 end if;
end;
$$;
revoke all on function nyambi_private.pay_task(),nyambi_private.seed_sim_wallet() from public,anon,authenticated;
revoke all on function public.simulate_wallet(text,jsonb),public.resolve_sim_withdrawal(uuid,boolean,text) from public,anon;
grant execute on function public.simulate_wallet(text,jsonb),public.resolve_sim_withdrawal(uuid,boolean,text) to authenticated;
alter publication supabase_realtime add table public.sim_entries,public.job_boosts;
