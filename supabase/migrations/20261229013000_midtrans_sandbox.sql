-- Sandbox credits are part of the simulation ledger only.
create table public.sandbox_orders (
 id uuid primary key default gen_random_uuid(),
 account uuid not null references public.profiles(id) on delete cascade,
 request_id text not null check (request_id ~ '^[a-zA-Z0-9-]{8,80}$'),
 amount integer not null check (amount between 10000 and 10000000),
 checkout text,
 state text not null default 'pending' check (state in ('pending','paid','failed')),
 provider_id text unique,
 created timestamptz not null default now(),
 unique(account,request_id),
 check (state <> 'paid' or provider_id is not null)
);
alter table public.sandbox_orders enable row level security;
revoke all on public.sandbox_orders from public, anon, authenticated;
grant select,insert,update on public.sandbox_orders to service_role;
create index pending_sandbox_orders on public.sandbox_orders(account,created desc) where state='pending';

create function nyambi_private.apply_sandbox_credit() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if old.state <> 'pending' or new.account<>old.account or new.amount<>old.amount or new.id<>old.id then
   raise exception 'Invalid order change';
 end if;
 if new.state='paid' then
   perform from public.profiles where id=new.account for update;
   insert into public.sim_entries(account,operation,kind,delta,description,method)
   values(new.account,'snap:'||new.id,'topup',new.amount,'Isi saldo · Midtrans Sandbox','Midtrans Snap');
 end if;
 return new;
end;
$$;
create trigger apply_sandbox_credit before update on public.sandbox_orders
 for each row execute function nyambi_private.apply_sandbox_credit();

-- Keep existing role checks, withdrawal and boost rules. Retire direct top-ups.
alter function public.simulate_wallet(text,jsonb) set schema nyambi_private;
revoke all on function nyambi_private.simulate_wallet(text,jsonb) from public, anon, authenticated;
create function public.simulate_wallet(token text, action jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
begin
 if action->>'kind' not in ('boost','withdraw','ad') or action->>'kind' is null then
   raise exception 'Unsupported operation';
 end if;
 return nyambi_private.simulate_wallet(token,action);
end;
$$;
revoke all on function public.simulate_wallet(text,jsonb) from public,anon;
grant execute on function public.simulate_wallet(text,jsonb) to authenticated;
