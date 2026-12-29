alter table public.conversations drop constraint conversations_kind_check,
  add constraint conversations_kind_check check(kind in ('job','project','freelancer'));

create or replace function public.open_conversation(topic text,target uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
 actor uuid := auth.uid();
 w uuid;
 e uuid;
 worker_label text;
 company_label text;
 subject text;
 ref uuid;
 result uuid;
 room_kind text := case when topic='submission' then 'job' else topic end;
begin
 if topic='job' then
   select j.id,p.id,j.employer,p.display_name,j.payload->>'company',j.payload->>'title'
    into strict ref,w,e,worker_label,company_label,subject
    from public.jobs j join public.profiles p on p.id=actor and p.role='job_seeker'
    where j.id=target and ((j.active and j.deadline >= (now() at time zone 'Asia/Jakarta')::date)
      or exists(select from public.submissions s where s.job_id=j.id and s.applicant=actor));
 elsif topic='submission' then
   select job_id,applicant,employer,payload->>'name',payload->>'company',payload->>'title'
    into strict ref,w,e,worker_label,company_label,subject
    from public.submissions where id=target and employer=actor and (payload#>>'{events,-1,stage}') is distinct from 'withdrawn';
 elsif topic='project' then
   select id,worker,employer,payload->>'worker',payload->>'employer',payload->>'title'
    into strict ref,w,e,worker_label,company_label,subject
    from public.freelance_projects where id=target and actor in (worker,employer);
 elsif topic='freelancer' then
   select p.id,p.author,viewer.id,p.author_name,viewer.display_name,p.title
    into strict ref,w,e,worker_label,company_label,subject
    from public.project_posts p
    join public.profiles viewer on viewer.id=actor and viewer.role='employer'
    join public.profiles owner_profile on owner_profile.id=p.author and owner_profile.role='job_seeker'
    where p.id=target and p.side='worker' and p.active for share of p;
 else raise exception 'Invalid topic'; end if;
 insert into public.conversations(kind,reference,worker,employer,worker_name,company,title)
 values(room_kind,ref,w,e,worker_label,company_label,subject)
 on conflict(kind,reference,worker,employer) do nothing returning id into result;
 if result is null then
   select id into strict result from public.conversations
    where kind=room_kind and reference=ref and worker=w and employer=e;
 end if;
 return result;
end;
$$;
