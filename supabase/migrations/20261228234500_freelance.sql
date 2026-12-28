create table public.project_posts (
  id uuid primary key default gen_random_uuid(),
  author uuid not null references public.profiles on delete cascade,
  side text not null check(side in ('worker','employer')),
  author_name text not null,
  title text not null check(length(trim(title)) between 3 and 100),
  scope text not null check(length(trim(scope)) between 10 and 600),
  price bigint not null check(price between 1 and 999999999999),
  days int not null check(days between 1 and 365),
  revisions int not null check(revisions between 0 and 20),
  active boolean not null default true,
  created timestamptz not null default now()
);
create table public.freelance_projects (
  id uuid primary key default gen_random_uuid(),
  post uuid references public.project_posts on delete set null,
  employer uuid not null references public.profiles on delete cascade,
  worker uuid not null references public.profiles on delete cascade,
  version integer not null default 0,
  payload jsonb not null,
  updated timestamptz not null default now(),
  check(employer <> worker)
);
create index projects_worker on public.freelance_projects(worker);
create index projects_employer on public.freelance_projects(employer);
create unique index pending_offers on public.freelance_projects(post,worker,employer)
 where payload->>'status' = 'pending';
alter table public.project_posts enable row level security;
alter table public.freelance_projects enable row level security;
revoke all on public.project_posts,public.freelance_projects from public,anon,authenticated;
grant select on public.project_posts,public.freelance_projects to authenticated;
create policy published_posts on public.project_posts for select to authenticated using(active or author = (select auth.uid()));
create policy project_members on public.freelance_projects for select to authenticated using((select auth.uid()) in (worker,employer));

create function public.publish_project(title text, scope text, price bigint, days int, revisions int)
returns uuid language plpgsql security definer set search_path = '' as $$
declare result uuid;
begin
  insert into public.project_posts(author,side,author_name,title,scope,price,days,revisions)
    select p.id,case when role='employer' then 'employer' else 'worker' end,display_name,
      trim(title),trim(scope),price,days,revisions from public.profiles p
    where p.id=auth.uid() and role in ('job_seeker','employer') returning id into strict result;
  return result;
end;
$$;

create function public.close_project_post(target uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.project_posts set active=false where id=target and author=auth.uid() and active;
  if not found then raise exception 'Post unavailable'; end if;
end;
$$;

create function public.offer_project(target uuid,brief text,price bigint) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  item public.project_posts;
  actor public.profiles;
  side text;
  result uuid;
  stamp bigint := floor(extract(epoch from clock_timestamp())*1000);
begin
  select * into strict item from public.project_posts where id=target and active for share;
  select * into strict actor from public.profiles where id=auth.uid() and role in ('employer','job_seeker');
  side := case when actor.role='employer' then 'employer' else 'worker' end;
  if item.side=side or price is null or price not between 1 and 999999999999
    or brief is null or length(trim(brief)) not between 10 and 600 then raise exception 'Invalid offer'; end if;
  insert into public.freelance_projects(post,employer,worker,payload)
  values (target,case when side='worker' then item.author else actor.id end,
    case when side='worker' then actor.id else item.author end,
    jsonb_build_object('creator',side,'packageId',target,'title',item.title,'scope',item.scope,
      'brief',trim(brief),'days',item.days,'revisions',item.revisions,'price',price,
      'worker',case when side='worker' then actor.display_name else item.author_name end,
      'employer',case when side='worker' then item.author_name else actor.display_name end,
      'status','pending','createdAt',stamp,'signatures','{}'::jsonb,'completedSteps','[]'::jsonb,
      'reviews','{}'::jsonb,'deliveries','[]'::jsonb,
      'bids',jsonb_build_array(jsonb_build_object('price',price,'by',side,'at',stamp))))
  returning id into result;
  return result;
end;
$$;

create function public.act_project(target uuid,expected int,action jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  item public.freelance_projects;
  state jsonb;
  phase text;
  side text;
  op text := action->>'op';
  stamp bigint;
  steps jsonb;
  step int;
  note text := trim(action->>'note');
  link text := action->>'url';
  entry jsonb;
begin
  select * into strict item from public.freelance_projects
    where id=target and auth.uid() in (worker,employer) for update;
  if expected is distinct from item.version or length(action::text)>10000 then raise exception 'Version changed'; end if;
  side := case when item.worker=auth.uid() then 'worker' else 'employer' end;
  state := item.payload;
  phase := state->>'status';
  stamp := floor(extract(epoch from clock_timestamp())*1000);
  if phase='pending' and state#>>'{bids,-1,by}'<>side and op in ('agreed','declined','counter') then
    if op='counter' then
      if coalesce(action->>'price','') !~ '^[1-9][0-9]{0,11}$' or action->>'price'=state->>'price'
        then raise exception 'Invalid price'; end if;
      state := state || jsonb_build_object('price',(action->>'price')::bigint,'bids',
        (state->'bids') || jsonb_build_object('by',side,'at',stamp,'price',(action->>'price')::bigint));
    else phase := op; end if;
  elsif phase='agreed' and op='sign' and not (state->'signatures' ? side) then
    state := jsonb_set(state,array['signatures',side],to_jsonb(stamp));
    if state->'signatures' ?& array['worker','employer'] then
      phase := 'active';
      state := state || jsonb_build_object('startedAt',stamp,'dueAt',stamp + (state->>'days')::bigint*86400000);
    end if;
  elsif phase='active' and side='worker' and op='step' and action->>'index' in ('0','1','2') then
    steps := state->'completedSteps';
    step := (action->>'index')::int;
    if steps @> jsonb_build_array(step) then
      select coalesce(jsonb_agg(e),'[]') into steps from jsonb_array_elements(steps) e where e<>to_jsonb(step);
    else steps := steps || jsonb_build_array(step); end if;
    state := jsonb_set(state,'{completedSteps}',steps);
  elsif phase in ('active','revision') and side='worker' and op='deliver' and state->'completedSteps' @> '[0,1,2]'
    and length(note) between 1 and 500 and length(link)<=2048
    and link ~ '^https://[A-Za-z0-9.-]+[.][A-Za-z0-9-]+(:[0-9]+)?([/?#].*)?$' and link !~ '[[:space:]]' and position(chr(92) in link)=0 then
    phase := 'submitted';
    entry := jsonb_build_object('url',link,'note',note,'submittedAt',stamp);
    state := jsonb_set(state,'{deliveries}',(state->'deliveries') || entry);
  elsif phase='submitted' and side='employer' and op in ('completed','revision') then
    entry := (state#>'{deliveries,-1}') || jsonb_build_object('reviewedAt',stamp);
    if op='revision' then
      if note is null or length(note) not between 1 and 500 or jsonb_array_length(state->'deliveries')>(state->>'revisions')::int
        then raise exception 'Invalid revision'; end if;
      entry := entry || jsonb_build_object('revisionReason',note);
    end if;
    phase := op;
    state := jsonb_set(state,'{deliveries,-1}',entry);
  elsif phase='completed' and op='review' and not (state->'reviews' ? side)
    and action->>'stars' in ('1','2','3','4','5') and length(note)<=500 and note !~ '[^[:space:]]+@[^[:space:]]+' then
    state := jsonb_set(state,array['reviews',side],jsonb_build_object('stars',(action->>'stars')::int,'comment',note,'createdAt',stamp));
  else raise exception 'Action unavailable'; end if;
  update public.freelance_projects set version=version+1,updated=clock_timestamp(),
    payload=state || jsonb_build_object('status',phase,'updatedAt',stamp) where id=target;
end;
$$;

revoke all on function public.publish_project(text,text,bigint,int,int),public.close_project_post(uuid),
 public.offer_project(uuid,text,bigint),public.act_project(uuid,int,jsonb) from public,anon;
grant execute on function public.publish_project(text,text,bigint,int,int),public.close_project_post(uuid),
 public.offer_project(uuid,text,bigint),public.act_project(uuid,int,jsonb) to authenticated;
