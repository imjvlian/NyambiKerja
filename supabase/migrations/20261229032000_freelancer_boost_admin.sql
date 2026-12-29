-- Changing a plan affects only future sales. Count receipts at their original price.
create function public.admin_boost_plans()
returns table (
  id text, name text, days integer, price integer, active boolean,
  purchases bigint, running bigint, revenue bigint
)
language plpgsql stable security definer set search_path='' as $$
begin
  if not exists(select from public.profiles actor where actor.id=auth.uid() and actor.role='admin')
    then raise exception 'Admin required'; end if;
  return query
    select p.id,p.name,p.days,p.price,p.active,
      count(b.id),count(b.id) filter (where b.starts_at<=now() and b.expires_at>now()),
      coalesce(sum(b.price),0)
    from public.freelancer_boost_plans p
    left join public.freelancer_boosts b on b.plan_id=p.id
    group by p.id
    order by p.days;
end;
$$;

create function public.admin_update_boost_plan(package_id text, new_price integer, new_active boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not exists(select from public.profiles where id=auth.uid() and role='admin')
    then raise exception 'Admin required'; end if;
  if new_price is null or new_price<=0 or new_active is null
    then raise exception 'Invalid plan'; end if;
  update public.freelancer_boost_plans set price=new_price,active=new_active where id=package_id;
  if not found then raise exception 'Plan not found'; end if;
end;
$$;

revoke all on function public.admin_boost_plans(),public.admin_update_boost_plan(text,integer,boolean) from public,anon;
grant execute on function public.admin_boost_plans(),public.admin_update_boost_plan(text,integer,boolean) to authenticated;
