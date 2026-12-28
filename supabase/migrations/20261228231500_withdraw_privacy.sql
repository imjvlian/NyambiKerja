-- Storage read_copy also uses this policy for access to the PDF.
alter policy submissions_parties on public.submissions using (
  applicant = (select auth.uid()) or (employer = (select auth.uid())
    and (payload#>>'{events,-1,stage}') is distinct from 'withdrawn')
);
