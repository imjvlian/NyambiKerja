create index active_worker_posts_by_author on public.project_posts(author)
  where active and side='worker';

-- Only expose authors of visible services. Receipts stay private to each worker.
create function public.boosted_freelancer_authors() returns table(author uuid)
language sql stable security definer set search_path='' as $$
  select distinct b.worker
  from public.freelancer_boosts b
  join public.profiles worker_profile on worker_profile.id=b.worker and worker_profile.role='job_seeker'
  where b.starts_at<=now() and b.expires_at>now()
    and exists(select from public.profiles viewer where viewer.id=auth.uid() and viewer.role='employer')
    and exists(select from public.project_posts p where p.author=b.worker and p.side='worker' and p.active)
$$;
revoke all on function public.boosted_freelancer_authors() from public,anon;
grant execute on function public.boosted_freelancer_authors() to authenticated;
