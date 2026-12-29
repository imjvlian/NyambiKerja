-- No backfill. Activation is explicit after verification of the sender.
create table nyambi_private.receipt_settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false
);
insert into nyambi_private.receipt_settings default values;

create table nyambi_private.wallet_receipts (
  seq bigint generated always as identity primary key,
  entry_id uuid not null references public.sim_entries on delete cascade,
  status text not null,
  occurred timestamptz not null,
  state text not null check (state in ('pending','accepted','failed','unknown','skipped')),
  attempts int not null default 0,
  due timestamptz not null default now(),
  response_code int,
  accepted_at timestamptz,
  unique(entry_id,status)
);
create index wallet_receipts_due on nyambi_private.wallet_receipts(due,seq) where state='pending';
revoke all on nyambi_private.receipt_settings,nyambi_private.wallet_receipts from public,anon,authenticated;

create function nyambi_private.queue_receipt() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.kind='seed' or (tg_op='UPDATE' and old.status=new.status) then return new; end if;
  insert into nyambi_private.wallet_receipts(entry_id,status,occurred,state)
  select new.id,new.status,coalesce(new.reviewed,new.created),
    case when enabled then 'pending' else 'skipped' end
  from nyambi_private.receipt_settings on conflict do nothing;
  return new;
end;
$$;
create trigger wallet_receipt after insert or update of status on public.sim_entries
for each row execute function nyambi_private.queue_receipt();

create function nyambi_private.brevo_send(payload jsonb) returns int
language plpgsql set search_path='' as $$
declare
  api_key text;
  response extensions.http_response;
begin
  select decrypted_secret into api_key from vault.decrypted_secrets where name='brevo_api_key';
  if nullif(trim(api_key),'') is null then return -1; end if;
  select * into response from extensions.http((
    'POST','https://api.brevo.com/v3/smtp/email',
    array[extensions.http_header('api-key',api_key)],'application/json',payload::text
  )::extensions.http_request);
  return response.status;
exception when others then
  -- Transport failure may have happened after acceptance. Never log payloads or headers.
  return 0;
end;
$$;

-- One request per transaction. Never replay an ambiguous result automatically.
create function nyambi_private.send_receipt() returns void
language plpgsql set search_path='' as $$
declare
  r record;
  ref text;
  label text;
  outcome text;
  amount text;
  body text;
  code int;
begin
  if not exists(select from nyambi_private.receipt_settings where enabled)
    or not pg_try_advisory_xact_lock(61230010000) then return; end if;
  select q.seq,q.status,q.occurred,q.attempts,e.id,e.kind,e.operation,e.delta,e.status current_status,
    u.email,u.email_confirmed_at into r
  from nyambi_private.wallet_receipts q join public.sim_entries e on e.id=q.entry_id
  join auth.users u on u.id=e.account
  where q.state='pending' and q.due<=now()
  order by q.due,q.seq limit 1 for update of q skip locked;
  if not found then return; end if;
  if r.status<>r.current_status or nullif(trim(r.email),'') is null or r.email_confirmed_at is null then
    update nyambi_private.wallet_receipts set state='skipped' where seq=r.seq;
    return;
  end if;
  ref:='NK-'||r.id||case r.status when 'pending' then '-P' when 'rejected' then '-R' else '-S' end;
  label:=case r.kind
    when 'topup' then 'Isi saldo'
    when 'withdraw' then 'Penarikan'
    when 'refund' then 'Pengembalian dana'
    when 'boost' then case when r.operation like 'freelancer:%' then 'Boost profil' else 'Boost lowongan' end
    when 'task' then case when r.delta>0 then 'Imbalan tugas' else 'Pembayaran tugas' end
    when 'ad' then 'Imbalan iklan' else 'Transaksi dompet' end;
  outcome:=case when r.status='pending' then 'Menunggu · Dana ditahan'
    when r.status='rejected' then 'Ditolak · Tidak dibayarkan'
    when r.kind='refund' then 'Dikembalikan'
    when r.delta>0 then 'Berhasil · Dana masuk' else 'Berhasil · Dana keluar' end;
  amount:='Rp'||replace(to_char(abs(r.delta::numeric),'FM9,999,999,999,999,999,999'),',','.');
  -- Only controlled labels, amounts, UUID and timestamp enter the HTML.
  body:=concat_ws(E'\n','Bukti transaksi simulasi',label||' · '||amount,outcome,
    to_char(r.occurred at time zone 'Asia/Jakarta','DD-MM-YYYY HH24:MI:SS')||' WIB',ref,
    'Khusus pengujian. Tidak ada perpindahan uang nyata.','Bantuan · help@nyambikerja.my.id');
  code:=nyambi_private.brevo_send(jsonb_build_object(
    'sender',jsonb_build_object('name','Nyambi Kerja','email','no-reply@nyambikerja.my.id'),
    'replyTo',jsonb_build_object('email','help@nyambikerja.my.id'),
    'to',jsonb_build_array(jsonb_build_object('email',r.email)),
    'subject','[Simulasi] '||label||' · '||outcome,
    'textContent',body,
    'htmlContent','<div style="color:#10213b;font:16px/1.7 sans-serif;padding:20px;overflow-wrap:anywhere">'
      ||'<strong style="border-bottom:4px solid #bcdf33">Nyambi Kerja</strong><p>'
      ||replace(body,E'\n','<br>')||'</p></div>'
  ));
  update nyambi_private.wallet_receipts set attempts=attempts+1,response_code=code,
    state=case when code=201 then 'accepted'
      when code in (429,-1) and attempts<4 then 'pending'
      when code=0 or code>=500 then 'unknown' else 'failed' end,
    due=now()+interval '1 minute' * power(2,attempts),
    accepted_at=case when code=201 then clock_timestamp() end
  where seq=r.seq;
end;
$$;
revoke all on function nyambi_private.queue_receipt(),nyambi_private.brevo_send(jsonb),
  nyambi_private.send_receipt() from public,anon,authenticated;
select cron.schedule('nyambi-wallet-receipts','10 seconds','select nyambi_private.send_receipt()');
