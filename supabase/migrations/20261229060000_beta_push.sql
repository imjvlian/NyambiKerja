-- Only beta clients register. Supabase Auth deletes the binding on sign-out.
create extension if not exists http with schema extensions;
create extension if not exists pg_cron;

create table nyambi_private.push_devices (
  session_id uuid primary key references auth.sessions(id) on delete cascade,
  owner uuid not null references public.profiles(id) on delete cascade,
  token text unique not null,
  categories text[] not null,
  refreshed timestamptz not null default now()
);
create index push_devices_owner on nyambi_private.push_devices(owner);
create table nyambi_private.push_delivery (
  request_id bigint generated always as identity primary key,
  session_id uuid not null references nyambi_private.push_devices on delete cascade,
  created timestamptz not null default now(),
  ticket text,
  sent timestamptz,
  notification jsonb not null,
  result text
);
revoke all on nyambi_private.push_devices,nyambi_private.push_delivery from public,anon,authenticated;

create function public.sync_beta_push(device_token text, topics text[]) returns void
language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  sid uuid := (auth.jwt()->>'session_id')::uuid;
begin
  if not exists(select from auth.sessions where id=sid and user_id=actor) then
    raise exception 'Session required';
  end if;
  if device_token is null or coalesce(cardinality(topics),0)=0 then
    delete from nyambi_private.push_devices where session_id=sid and owner=actor;
    return;
  end if;
  if device_token !~ '^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9_-]{10,200}\]$'
    or cardinality(topics)>3 or not topics <@ array['applications','chat','moderation'] then
    raise exception 'Invalid device';
  end if;
  delete from nyambi_private.push_devices where session_id=sid and token<>device_token;
  insert into nyambi_private.push_devices(session_id,owner,token,categories)
  values(sid,actor,device_token,topics)
  on conflict(token) do update set categories=excluded.categories,refreshed=now()
    where push_devices.session_id=sid;
end;
$$;
revoke all on function public.sync_beta_push(text,text[]) from public, anon;
grant execute on function public.sync_beta_push(text,text[]) to authenticated;

-- The database determines recipients and sends only generic text after commit.
create function nyambi_private.beta_notify() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  recipient uuid;
  topic text;
  event_type text;
  message text;
  device record;
begin
  if tg_table_name='chat_messages' then
    select case when worker=new.sender then employer else worker end into recipient
      from public.conversations where id=new.conversation and new.sender in (worker,employer);
    topic:='chat'; event_type:='chat_message'; message:='Ada pesan baru.';
  elsif tg_table_name='submissions' then
    if tg_op='UPDATE' and new.payload->'events' is not distinct from old.payload->'events' then return new; end if;
    recipient:=case when tg_op='INSERT' or auth.uid()=new.applicant then new.employer else new.applicant end;
    topic:='applications'; event_type:='application_status_updated';
    message:=case when tg_op='INSERT' then 'Ada lamaran baru.' else 'Ada pembaruan lamaran.' end;
  elsif tg_table_name='content_reports' then
    topic:='moderation'; event_type:='admin_report'; message:='Ada laporan baru untuk ditinjau.';
  else return new;
  end if;
  for device in
    select d.session_id,d.owner,p.role from nyambi_private.push_devices d
    join public.profiles p on p.id=d.owner
    join auth.sessions s on s.id=d.session_id and s.user_id=d.owner
    where (d.owner=recipient or (topic='moderation' and p.role='admin'))
      and topic=any(d.categories) and d.refreshed>now()-interval '30 days'
      and (s.not_after is null or s.not_after>now())
  loop
    insert into nyambi_private.push_delivery(session_id,notification)
    values(device.session_id,jsonb_build_object('title','Nyambi Kerja','body',message,
      'sound','default','channelId','default','ttl',600,'topic',topic,
      'data',jsonb_build_object('type',event_type,'recipient',device.role||'/'||device.owner,'remote',true)));
  end loop;
  return new;
exception when others then
  raise warning 'Push enqueue failed (%)',sqlstate;
  return new;
end;
$$;
revoke all on function nyambi_private.beta_notify() from public,anon,authenticated;
create trigger push_chat after insert on public.chat_messages for each row execute function nyambi_private.beta_notify();
create trigger push_application after insert or update of payload on public.submissions for each row execute function nyambi_private.beta_notify();
create trigger push_report after insert on public.content_reports for each row execute function nyambi_private.beta_notify();

-- Never call a network service from the transaction writing a chat or application.
create function nyambi_private.expo_post(receipts boolean, payload jsonb) returns jsonb
language plpgsql set search_path='' as $$
declare
  response extensions.http_response;
begin
  select * into response from extensions.http_post(
    case when receipts then 'https://exp.host/--/api/v2/push/getReceipts'
      else 'https://exp.host/--/api/v2/push/send' end::varchar,
    payload::text::varchar,'application/json'::varchar);
  if response.status=200 then return response.content::jsonb->'data'; end if;
  return null;
exception when others then return null;
end;
$$;

create function nyambi_private.process_push() returns void
language plpgsql set search_path='' as $$
declare
  batch bigint[];
  payload jsonb;
  replies jsonb;
  row_data record;
  reply jsonb;
  reason text;
begin
  if not pg_try_advisory_xact_lock(29060000) then return; end if;
  delete from nyambi_private.push_devices where refreshed<now()-interval '30 days';
  delete from nyambi_private.push_delivery where created<now()-interval '24 hours'
    or (sent is null and created<now()-interval '10 minutes');
  delete from nyambi_private.push_delivery q using nyambi_private.push_devices d
    where q.session_id=d.session_id and q.sent is null and not (q.notification->>'topic'=any(d.categories));

  select array_agg(id order by id),jsonb_agg(msg order by id) into batch,payload from (
    select q.request_id id,(q.notification-'topic')||jsonb_build_object('to',d.token) msg
      from nyambi_private.push_delivery q join nyambi_private.push_devices d using(session_id)
      join auth.sessions s on s.id=d.session_id and s.user_id=d.owner
      join public.profiles p on p.id=d.owner
      where q.sent is null and (s.not_after is null or s.not_after>now())
        and q.notification#>>'{data,recipient}'=p.role||'/'||p.id
      order by q.request_id limit 100
  ) pending;
  if batch is not null then
    replies:=nyambi_private.expo_post(false,payload);
    for i in 1..cardinality(batch) loop
      reply:=replies->(i-1);
      if reply->>'status'='ok' and reply->>'id' is not null then
        update nyambi_private.push_delivery set sent=now(),ticket=reply->>'id' where request_id=batch[i];
      else
        reason:=coalesce(reply#>>'{details,error}','unconfirmed');
        update nyambi_private.push_delivery set sent=now(),result=reason where request_id=batch[i];
        if reason='DeviceNotRegistered' then
          delete from nyambi_private.push_devices where session_id=(
            select session_id from nyambi_private.push_delivery where request_id=batch[i]);
        end if;
      end if;
    end loop;
  end if;

  select jsonb_build_object('ids',jsonb_agg(ticket)) into payload from (
    select ticket from nyambi_private.push_delivery where ticket is not null and result is null
      and sent<now()-interval '15 minutes' order by sent limit 100
  ) ready having count(*)>0;
  if payload is null then return; end if;
  replies:=nyambi_private.expo_post(true,payload);
  for row_data in select * from nyambi_private.push_delivery where (payload->'ids') ? ticket loop
    reply:=replies->row_data.ticket;
    reason:=case when reply->>'status'='ok' then 'accepted' else coalesce(reply#>>'{details,error}','unknown') end;
    update nyambi_private.push_delivery set result=reason where request_id=row_data.request_id;
    if reason='DeviceNotRegistered' then
      delete from nyambi_private.push_devices where session_id=row_data.session_id;
    end if;
  end loop;
end;
$$;
revoke all on function nyambi_private.expo_post(boolean,jsonb),nyambi_private.process_push() from public,anon,authenticated;
select cron.schedule('nyambi-beta-push','30 seconds','select nyambi_private.process_push()');
