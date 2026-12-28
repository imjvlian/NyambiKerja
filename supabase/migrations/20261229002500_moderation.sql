alter table public.jobs add column blocked boolean not null default false,
 add constraint jobs_moderation check(not (blocked and active));
alter table public.tasks add column blocked boolean not null default false,
 add constraint tasks_moderation check(not (blocked and active));

create table public.content_reports (
 id uuid primary key default gen_random_uuid(),
 reporter uuid not null references public.profiles on delete cascade,
 kind text not null check(kind in ('job','gig')),
 target uuid not null,
 title text not null,
 reason text not null check(length(trim(reason)) between 1 and 100),
 description text not null check(length(description)<=2000),
 created timestamptz not null default now(),
 status text not null default 'pending' check(status in ('pending','removed','dismissed')),
 reviewer uuid references public.profiles on delete set null,
 reviewed timestamptz
);
create unique index open_reports on public.content_reports(reporter,kind,target) where status='pending';
alter table public.content_reports enable row level security;
revoke all on public.content_reports from public,anon,authenticated;
grant select on public.content_reports to authenticated;
create policy reports_visible on public.content_reports for select to authenticated using(
 reporter=auth.uid() or exists(select from public.profiles where id=auth.uid() and role='admin'));

create function public.report_content(category text,subject uuid,reason_text text,details text)
returns void language plpgsql security definer set search_path = '' as $$
declare label text;
begin
 if not exists(select from public.profiles where id=auth.uid() and role='job_seeker') then raise exception 'Worker required'; end if;
 if category='job' then
   select payload->>'title' into strict label from public.jobs where id=subject and active;
 elsif category='gig' then
   select payload->>'title' into strict label from public.tasks where id=subject and active;
 else raise exception 'Unknown category'; end if;
 insert into public.content_reports(reporter,kind,target,title,reason,description)
 values(auth.uid(),category,subject,label,trim(reason_text),trim(details));
end;
$$;

create function public.moderate_content(category text,subject uuid,block_content boolean,report_id uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
 if not exists(select from public.profiles where id=auth.uid() and role='admin') or block_content is null
   then raise exception 'Admin required'; end if;
 if report_id is not null then
   update public.content_reports set status=case when block_content then 'removed' else 'dismissed' end,
     reviewer=auth.uid(), reviewed=clock_timestamp()
     where id=report_id and kind=category and target=subject and status='pending';
   if not found then raise exception 'Report unavailable'; end if;
   if not block_content then return; end if;
 end if;
 if category='job' then
   update public.jobs set active=false,blocked=block_content where id=subject;
 elsif category='gig' then
   update public.tasks set active=false,blocked=block_content where id=subject;
 else raise exception 'Unknown category'; end if;
 if not found then raise exception 'Missing content'; end if;
end;
$$;

create function public.moderation_dashboard() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
 if not exists(select from public.profiles where id=auth.uid() and role='admin') then raise exception 'Admin required'; end if;
 return jsonb_build_object('accounts',(select count(*) from public.profiles),
  'boosts',(select coalesce(-sum(delta),0) from public.sim_entries where kind='boost'),
  'items',coalesce((select jsonb_agg(jsonb_build_object('kind',kind,'id',id,'title',payload->>'title',
    'company',coalesce(payload->>'company',payload->>'employerName'),'blocked',blocked,'active',active))
    from (select 'job' as kind,id,payload,blocked,active and deadline>=(now() at time zone 'Asia/Jakarta')::date as active from public.jobs
      union all select 'gig',id,payload,blocked,active from public.tasks) all_items),'[]'));
end;
$$;
revoke all on function public.report_content(text,uuid,text,text),public.moderate_content(text,uuid,boolean,uuid),
 public.moderation_dashboard() from public,anon;
grant execute on function public.report_content(text,uuid,text,text),public.moderate_content(text,uuid,boolean,uuid),
 public.moderation_dashboard() to authenticated;
alter publication supabase_realtime add table public.content_reports;
