create table public.conversations (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('job','project')),
 reference uuid not null,
 worker uuid not null references public.profiles on delete cascade,
 employer uuid not null references public.profiles on delete cascade,
 worker_name text not null,
 company text not null,
 title text not null,
 last_seq integer not null default 0,
 worker_read integer not null default 0,
 employer_read integer not null default 0,
 updated timestamptz not null default now(),
 unique(kind,reference,worker,employer)
);
create index conversations_worker on public.conversations(worker);
create index conversations_employer on public.conversations(employer);
create table public.chat_messages (
 conversation uuid not null references public.conversations on delete cascade,
 seq integer not null,
 sender uuid not null references public.profiles on delete cascade,
 request_id text not null check(length(request_id) between 1 and 100),
 body text not null check(length(trim(body)) between 1 and 2000),
 sent timestamptz not null default clock_timestamp(),
 primary key(conversation,seq),
 unique(conversation,sender,request_id)
);
create table public.notice_reads (
 account uuid not null default auth.uid() references public.profiles on delete cascade,
 notice text not null check(length(notice) between 1 and 512),
 primary key(account,notice)
);
alter table public.conversations enable row level security;
alter table public.chat_messages enable row level security;
alter table public.notice_reads enable row level security;
revoke all on public.conversations,public.chat_messages,public.notice_reads from public,anon,authenticated;
grant select on public.conversations,public.chat_messages,public.notice_reads to authenticated;
grant insert(notice) on public.notice_reads to authenticated;
create policy conversation_members on public.conversations for select to authenticated
 using((select auth.uid()) in (worker,employer));
create policy chat_members on public.chat_messages for select to authenticated
 using(exists(select from public.conversations c where c.id=conversation));
create policy my_reads on public.notice_reads for select to authenticated using(account=(select auth.uid()));
create policy record_reads on public.notice_reads for insert to authenticated with check(account=(select auth.uid()));

create function public.open_conversation(topic text,target uuid) returns uuid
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
 else raise exception 'Invalid topic'; end if;
 insert into public.conversations(kind,reference,worker,employer,worker_name,company,title)
 values(case when topic='project' then 'project' else 'job' end,ref,w,e,worker_label,company_label,subject)
 on conflict(kind,reference,worker,employer) do nothing returning id into result;
 if result is null then
   select id into strict result from public.conversations
    where kind=case when topic='project' then 'project' else 'job' end and reference=ref and worker=w and employer=e;
 end if;
 return result;
end;
$$;

create function public.send_chat(target uuid,operation text,message text) returns int
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); room public.conversations; prior public.chat_messages; n int;
begin
 select * into strict room from public.conversations where id=target and actor in (worker,employer) for update;
 select * into prior from public.chat_messages where conversation=target and sender=actor and request_id=operation;
 if found then
   if prior.body is distinct from trim(message) then raise exception 'Operation conflict'; end if;
   return prior.seq;
 end if;
 n := room.last_seq+1;
 insert into public.chat_messages(conversation,seq,sender,request_id,body) values(target,n,actor,operation,trim(message));
 update public.conversations set last_seq=n,updated=clock_timestamp(),
  worker_read=case when actor=worker then n else worker_read end,
  employer_read=case when actor=employer then n else employer_read end where id=target;
 return n;
end;
$$;
create function public.read_chat(target uuid,seen integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
 update public.conversations set
   worker_read=case when auth.uid()=worker then greatest(worker_read,seen) else worker_read end,
   employer_read=case when auth.uid()=employer then greatest(employer_read,seen) else employer_read end
 where id=target and auth.uid() in (worker,employer) and seen between 0 and last_seq;
 if not found then raise exception 'Invalid receipt'; end if;
end;
$$;
revoke all on function public.open_conversation(text,uuid),public.send_chat(uuid,text,text),public.read_chat(uuid,int) from public,anon;
grant execute on function public.open_conversation(text,uuid),public.send_chat(uuid,text,text),public.read_chat(uuid,int) to authenticated;

-- Messages are fetched through RLS after a conversation update.
alter publication supabase_realtime add table public.conversations,public.notice_reads,public.submissions,
 public.freelance_projects,public.task_claims;
