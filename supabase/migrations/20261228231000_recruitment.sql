create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  employer uuid not null references public.profiles on delete cascade,
  published timestamptz not null default now(),
  active boolean not null default true,
  deadline date not null,
  payload jsonb not null
);
create index jobs_owner on public.jobs(employer);
create index jobs_feed on public.jobs(published desc) where active;
alter table public.jobs enable row level security;
revoke all on public.jobs from public, anon, authenticated;
grant select on public.jobs to authenticated;
create policy jobs_visible on public.jobs for select to authenticated using (
  employer = (select auth.uid()) or (active and deadline >= (now() at time zone 'Asia/Jakarta')::date)
);

create function public.save_job(input jsonb) returns public.jobs
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  target uuid := nullif(input->>'id','')::uuid;
  result public.jobs;
  field text;
  due date := (input->>'deadline')::date;
begin
  if not exists(select from public.profiles where id = actor and role = 'employer') then
    raise exception 'Employer required';
  end if;
  input := input - array['id','publishedAt','active','expired','sample','boosted','applicantCount'];
  if jsonb_typeof(input) is distinct from 'object' or length(input::text) > 50000
    or input - array['title','company','location','description','category','salary','salaryType','workMode',
       'minimumEducation','experience','jobType','requirements','benefits','deadline'] <> '{}'::jsonb then
    raise exception 'Invalid fields';
  end if;
  foreach field in array array['title','company','location','description','category','salaryType','workMode',
    'minimumEducation','experience','jobType','deadline'] loop
    if jsonb_typeof(input->field) is distinct from 'string' or trim(input->>field) = '' then
      raise exception 'Missing job field';
    end if;
  end loop;
  foreach field in array array['requirements','benefits'] loop
    if jsonb_typeof(input->field) is distinct from 'array' or exists(
      select from jsonb_array_elements(input->field) el where jsonb_typeof(el) <> 'string'
    ) then raise exception 'Invalid job list'; end if;
  end loop;
  if jsonb_typeof(input->'salary') is distinct from 'number' or input->>'salary' !~ '^[1-9][0-9]{0,11}$'
    or input->>'salaryType' not in ('jam','bulan','task')
    or input->>'jobType' not in ('full_time','part_time','contract','freelance')
    or input->>'workMode' not in ('Onsite','Hybrid','Remote')
    or input->>'minimumEducation' not in ('Tanpa syarat','SMP','SMA/SMK','D3','S1','S2')
    or input->>'experience' not in ('Tanpa pengalaman','< 1 tahun','1–2 tahun','3–5 tahun','> 5 tahun')
    or input->>'category' not in ('Teknologi','Desain','Tulisan','Administrasi','Pemasaran','Logistik','Kuliner','Produksi','Riset','Lainnya')
    or input->>'deadline' !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' or due < (now() at time zone 'Asia/Jakarta')::date
    then raise exception 'Invalid job'; end if;
  if target is null then
    insert into public.jobs(employer,deadline,payload) values(actor,due,input) returning * into result;
  else
    update public.jobs set deadline = due, payload = input where id = target and employer = actor returning * into strict result;
  end if;
  return result;
end;
$$;

create function public.set_job_active(target uuid, enabled boolean) returns public.jobs
language plpgsql security definer set search_path = '' as $$
declare result public.jobs;
begin
  update public.jobs set active = enabled where id = target and employer = auth.uid()
    and (not enabled or deadline >= (now() at time zone 'Asia/Jakarta')::date) returning * into strict result;
  return result;
end;
$$;

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs on delete cascade,
  applicant uuid not null references public.profiles on delete cascade,
  employer uuid not null references public.profiles on delete cascade,
  submitted timestamptz not null default now(),
  cv_path text unique,
  payload jsonb not null,
  unique(applicant,job_id)
);
create index submissions_employer on public.submissions(employer);
alter table public.submissions enable row level security;
revoke all on public.submissions from public, anon, authenticated;
grant select on public.submissions to authenticated;
create policy submissions_parties on public.submissions for select to authenticated
  using ((select auth.uid()) in (applicant,employer));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('applications','applications',false,5242880,array['application/pdf']);
create policy submit_copy on storage.objects for insert to authenticated with check (
  bucket_id = 'applications' and name ~ ('^' || (select auth.uid())::text || '/[a-f0-9-]{36}-[0-9]+[.]pdf$')
);
create policy read_copy on storage.objects for select to authenticated using (
  bucket_id = 'applications' and exists(select from public.submissions s where s.cv_path = storage.objects.name)
);

create function public.submit_job(target uuid, message text, cv text default null) returns public.submissions
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  job public.jobs;
  person public.profiles;
  result public.submissions;
  contact text;
  skills jsonb;
begin
  select * into strict person from public.profiles where id = actor and role = 'job_seeker';
  select email into strict contact from auth.users where id = actor and email is not null;
  select * into strict job from public.jobs where id = target and active
    and deadline >= (now() at time zone 'Asia/Jakarta')::date for share;
  if length(message) > 20000 or message is null then raise exception 'Invalid letter'; end if;
  if cv is not null and (cv !~ ('^' || actor::text || '/' || target::text || '-[0-9]+[.]pdf$')
    or not exists(select from storage.objects where bucket_id = 'applications' and name = cv)
    or nullif(person.details#>>'{resume,name}','') is null) then raise exception 'Invalid CV'; end if;
  select coalesce(jsonb_agg(el->>'name'),'[]') into skills from jsonb_array_elements(person.details->'skillRatings') el
    where jsonb_typeof(el->'name') = 'string';
  insert into public.submissions(job_id, applicant, employer, cv_path, payload)
    values (target,actor,job.employer,cv,jsonb_strip_nulls(jsonb_build_object(
      'title',job.payload->>'title','company',job.payload->>'company','name',person.display_name,
      'email',contact,'skills',skills,'letter',trim(message),'events','[]'::jsonb,
      'attachment',case when cv is not null then person.details#>>'{resume,name}' end)))
    returning * into result;
  return result;
end;
$$;

create function public.advance_submission(target uuid, expected integer, action jsonb) returns public.submissions
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  row_data public.submissions;
  prior text;
  step text := action->>'type';
  stamp bigint := floor(extract(epoch from clock_timestamp())*1000);
  extra jsonb := '{}';
  offer jsonb := action->'offer';
  interview jsonb := action->'interview';
  allowed boolean := false;
  start_day date;
begin
  select * into strict row_data from public.submissions where id = target and actor in (applicant,employer) for update;
  prior := coalesce(row_data.payload#>>'{events,-1,stage}','submitted');
  if expected is distinct from jsonb_array_length(row_data.payload->'events') or length(action::text) > 20000
    or prior in ('rejected','withdrawn','declined','hired','refused') then raise exception 'Stage changed'; end if;
  if prior = 'offered' then
    allowed := actor = row_data.applicant and step in ('hired','refused');
  elsif actor = row_data.applicant then
    allowed := step = 'withdrawn' or (step = 'reschedule' and prior in ('invited','confirmed'))
      or (prior = 'invited' and (step = 'declined' or
        (step = 'confirmed' and (row_data.payload#>>'{interview,at}')::bigint > stamp)));
  elsif step = 'invited' then
    allowed := prior in ('viewed','reschedule','invited','confirmed')
      and jsonb_typeof(interview->'at') = 'number' and (interview->>'at')::bigint between stamp+1 and 8640000000000000
      and jsonb_typeof(interview->'venue') = 'string' and trim(interview->>'venue') <> '';
    extra := jsonb_build_object('interview',interview);
  elsif step = 'offered' then
    start_day := to_date(offer->>'startDate','DD/MM/YYYY');
    allowed := prior in ('viewed','confirmed') and jsonb_typeof(offer->'salary') = 'number'
      and offer->>'salary' ~ '^[1-9][0-9]{0,11}$' and jsonb_typeof(offer->'terms') = 'string'
      and to_char(start_day,'DD/MM/YYYY') = offer->>'startDate' and start_day >= (now() at time zone 'Asia/Jakarta')::date;
    extra := jsonb_build_object('offer',offer);
  else
    allowed := step = 'rejected' or (step = 'viewed' and prior = 'submitted');
  end if;
  if allowed is not true then raise exception 'Invalid transition'; end if;
  update public.submissions set payload = jsonb_set(payload || extra,'{events}',
    (payload->'events') || jsonb_build_object('stage',step,'at',stamp)) where id = target returning * into row_data;
  return row_data;
end;
$$;

revoke all on function public.save_job(jsonb), public.set_job_active(uuid,boolean),
  public.submit_job(uuid,text,text), public.advance_submission(uuid,integer,jsonb) from public, anon;
grant execute on function public.save_job(jsonb), public.set_job_active(uuid,boolean),
  public.submit_job(uuid,text,text), public.advance_submission(uuid,integer,jsonb) to authenticated;
