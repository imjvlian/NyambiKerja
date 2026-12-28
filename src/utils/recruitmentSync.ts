import type { Job } from '../types/index';
import type { Submission } from './recruitment';
import type { Catalog } from './catalog';

export type ListingRow = {
  id: string; employer: string; published: string; active: boolean; payload: Omit<Job, 'id' | 'publishedAt'>;
};
export type SubmissionRow = {
  id: string; applicant: string; employer: string; job_id: string; submitted: string; cv_path: string | null;
  payload: Omit<Submission, 'id' | 'owner' | 'jobId' | 'submittedAt' | 'reminderId' | 'cvPath'>;
};

export function listing(row: ListingRow, account: string, owner: string) {
  return {
    owner: row.employer === account ? owner : row.employer,
    job: { ...row.payload, id: row.id, publishedAt: row.published },
  };
}

export function submission(row: SubmissionRow, previous?: Submission): Submission {
  const same = previous?.id === row.id && previous.events?.length === row.payload.events?.length;
  return { ...row.payload, id: row.id, owner: row.applicant, jobId: row.job_id, submittedAt: Date.parse(row.submitted),
    cvPath: row.cv_path ?? undefined, reminderId: same ? previous?.reminderId : undefined };
}

export function mergeListing(current: Catalog, row: ListingRow, account: string, owner: string, created: boolean) {
  const hidden = current.hidden.filter(id => id !== row.id);
  const next = listing(row, account, owner);
  return { ...current, hidden: row.active ? hidden : [...hidden, row.id],
    listings: [next, ...current.listings.filter(x => x.job.id !== row.id)],
    drafts: created ? { ...current.drafts, [owner]: undefined } : current.drafts };
}
