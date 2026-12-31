-- nyambi-images filters by the verified user ID and reads role and media references.
grant select (id, role, details) on public.profiles to service_role;
