begin;
insert into auth.users(id, raw_user_meta_data) values
  ('00000000-0000-4000-8000-000000000931', '{"role":"job_seeker"}'),
  ('00000000-0000-4000-8000-000000000932', '{"role":"employer"}'),
  ('00000000-0000-4000-8000-000000000933', '{}');
update public.profiles set role = 'admin' where id = '00000000-0000-4000-8000-000000000933';

set local role authenticated;
do $$
declare
  worker constant text := '00000000-0000-4000-8000-000000000931';
  company constant text := '00000000-0000-4000-8000-000000000932';
  reviewer constant text := '00000000-0000-4000-8000-000000000933';
  absent constant jsonb := '{"status":"none","requested_at":null}';
  pending jsonb;
  submitted timestamptz;
  renewed timestamptz;
  own_request jsonb;
begin
  if has_function_privilege('anon', 'public.account_deletion_request(text)', 'execute')
    or has_function_privilege('anon', 'public.account_deletion_review(uuid,timestamptz,text)', 'execute')
    or has_function_privilege('anon', 'public.account_deletion_queue()', 'execute') then
    raise exception 'Anonymous access';
  end if;
  perform set_config('request.jwt.claim.sub', worker, true);
  if public.account_deletion_request() is distinct from absent then
    raise exception 'Unexpected initial state';
  end if;
  pending := public.account_deletion_request('request');
  if pending->>'status' is distinct from 'pending' or pending->>'requested_at' is null
    or public.account_deletion_request('request') is distinct from pending then
    raise exception 'Expected one pending request';
  end if;

  perform set_config('request.jwt.claim.sub', company, true);
  if public.account_deletion_request('cancel') is distinct from absent then
    raise exception 'Wrong account';
  end if;
  submitted := (public.account_deletion_request('request')->>'requested_at')::timestamptz;
  begin
    perform public.account_deletion_review(worker::uuid, (pending->>'requested_at')::timestamptz, 'approve');
    raise exception 'Review accepted without admin';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.account_deletion_request('delete');
    raise exception 'Invalid action accepted';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform public.account_deletion_queue();
    raise exception 'Admin required';
  exception when insufficient_privilege then null;
  end;

  perform set_config('request.jwt.claim.sub', reviewer, true);
  own_request := public.account_deletion_request('request');
  begin
    perform public.account_deletion_review(reviewer::uuid, (own_request->>'requested_at')::timestamptz, 'approve');
    raise exception 'Self approval';
  exception when insufficient_privilege then null;
  end;
  perform public.account_deletion_request('cancel');
  if not exists (select from public.account_deletion_queue() where user_id = worker::uuid
                 and role = 'job_seeker' and requested_at = (pending->>'requested_at')::timestamptz
                 and status = 'pending' and display_name is not null)
    or not exists (select from public.account_deletion_queue() where user_id = company::uuid and role = 'employer') then
    raise exception 'Missing pending requests';
  end if;

  perform set_config('request.jwt.claim.sub', worker, true);
  if public.account_deletion_request('cancel') is distinct from absent then
    raise exception 'Cancellation failed';
  end if;
  if public.account_deletion_request('cancel') is distinct from absent then
    raise exception 'Repeated cancellation failed';
  end if;
  perform set_config('request.jwt.claim.sub', reviewer, true);
  if exists (select from public.account_deletion_queue() where user_id = worker::uuid)
    or not exists (select from public.account_deletion_queue() where user_id = company::uuid) then
    raise exception 'Unexpected queue after cancellation';
  end if;
  perform public.account_deletion_review(company::uuid, submitted, 'reject');
  if exists (select from public.account_deletion_queue() where user_id = company::uuid) then
    raise exception 'Rejection remains in queue';
  end if;
  perform set_config('request.jwt.claim.sub', company, true);
  if public.account_deletion_request()->>'status' is distinct from 'rejected' then
    raise exception 'Rejection not visible to owner';
  end if;
  renewed := (public.account_deletion_request('request')->>'requested_at')::timestamptz;
  if renewed is null or renewed <= submitted then raise exception 'Submission not renewed'; end if;

  perform set_config('request.jwt.claim.sub', reviewer, true);
  begin
    perform public.account_deletion_review(company::uuid, submitted, 'approve');
    raise exception 'Stale decision';
  exception when no_data_found then null;
  end;
  perform public.account_deletion_review(company::uuid, renewed, 'approve');
  begin
    perform public.account_deletion_review(company::uuid, renewed, 'reject');
    raise exception 'Second decision';
  exception when no_data_found then null;
  end;
  if not exists (select from public.account_deletion_queue() where user_id = company::uuid and status = 'approved') then
    raise exception 'Missing approved request';
  end if;
  perform set_config('request.jwt.claim.sub', company, true);
  if public.account_deletion_request('cancel')->>'status' is distinct from 'approved'
    or public.account_deletion_request('request')->>'status' is distinct from 'approved'
    or not exists (select from public.profiles where id = company::uuid) then
    raise exception 'Approval must remain queued without deleting account';
  end if;
end;
$$;
reset role;
rollback;
