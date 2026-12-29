-- Separate from job promotions. The catalog alone cannot activate a boost.
create table public.freelancer_boost_plans (
  id text primary key check (id ~ '^[a-z][a-z0-9_-]{0,39}$'),
  name text not null check (length(trim(name)) between 1 and 40),
  days integer not null unique check (days between 1 and 365),
  price integer not null check (price > 0),
  active boolean not null default true
);
alter table public.freelancer_boost_plans enable row level security;
revoke all on public.freelancer_boost_plans from public, anon, authenticated;
grant select on public.freelancer_boost_plans to authenticated;
create policy active_freelancer_plans on public.freelancer_boost_plans
  for select to authenticated using (active);

insert into public.freelancer_boost_plans(id,name,days,price) values
  ('starter','Starter',1,5000),
  ('popular','Popular',3,12000),
  ('pro','Pro',7,25000),
  ('premium','Premium',30,79000);
