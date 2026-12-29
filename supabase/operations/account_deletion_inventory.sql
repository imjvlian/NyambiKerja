-- Operator only. Read-only snapshot for review, never a deletion authorization.
-- Recheck the exact user_id and requested_at with status approved before processing.
select r.user_id, r.requested_at, r.status, p.role,
  (select coalesce(sum(delta), 0) from public.sim_entries where account = r.user_id) as simulated_balance,
  (select count(*) from public.sim_entries where account = r.user_id and status = 'pending') as pending_entries,
  (select count(*) from public.sandbox_orders where account = r.user_id and state = 'pending') as pending_orders,
  (select count(*) from public.task_claims where r.user_id in (worker, employer)
    and status in ('claimed', 'submitted')) as open_claims,
  (select count(*) from public.task_payments where r.user_id in (worker, employer)) as task_payments,
  (select count(*) from public.freelance_projects where r.user_id in (worker, employer)) as projects_to_review,
  (select count(*) from public.submissions where r.user_id in (applicant, employer)) as submissions,
  (select count(*) from public.conversations where r.user_id in (worker, employer)) as shared_threads,
  (select count(*) from public.profile_images where owner_id = r.user_id) as cloudinary_images,
  (select count(*) from storage.objects where bucket_id in ('documents', 'applications')
    and split_part(name, '/', 1) = r.user_id::text) as private_files
from nyambi_private.account_deletion_requests r
join public.profiles p on p.id = r.user_id
where r.status in ('pending', 'approved')
order by r.requested_at;
