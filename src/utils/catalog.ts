import type { Company } from './company';
import type { Gig, Job } from '../types/index';
import type { JobDraft } from './jobEditor';

export interface Catalog {
  companies?: Record<string, Company>;
  tasks?: { owner: string; gig: Gig; active: boolean }[];
  listings: { owner: string; job: Job }[];
  hidden: string[];
  drafts: Record<string, JobDraft | undefined>;
}

export function emptyCatalog(): Catalog {
  return { listings: [], hidden: [], drafts: {} };
}

export function ownsJob(catalog: Catalog, owner: string, id: string) {
  return id.startsWith('job-') || catalog.listings.some(row => row.job.id === id && row.owner === owner);
}

export function expired(job: Job, now: number) {
  return !(new Date(job.deadline + 'T23:59:59.999').getTime() >= now);
}

export function publicJobs(catalog: Catalog, samples: Job[], now: number) {
  return [...catalog.listings.map(row => row.job), ...samples]
    .filter(job => !catalog.hidden.includes(job.id) && !expired(job, now));
}

export function publish(catalog: Catalog, owner: string, input: Job, now: number): Catalog | undefined {
  if (!owner || expired(input, now) || !input.title.trim() || !Number.isSafeInteger(input.salary) || input.salary <= 0) return;
  const existing = catalog.listings.find(row => row.job.id === input.id && row.owner === owner);
  if (input.id && !existing) return;
  const job: Job = {
    ...input, id: existing?.job.id ?? 'local-' + now + '-' + Math.random().toString(36).slice(2),
    publishedAt: existing?.job.publishedAt ?? new Date(now).toISOString(),
  };
  if (existing) return { ...catalog, listings: catalog.listings.map(row => row === existing ? { owner, job } : row) };
  return { ...catalog, listings: [{ owner, job }, ...catalog.listings], drafts: { ...catalog.drafts, [owner]: undefined } };
}

export function toggleListing(catalog: Catalog, owner: string, job: Job, active: boolean, now: number) {
  if (!owner || !ownsJob(catalog, owner, job.id) || (active && expired(job, now))) return;
  const hidden = catalog.hidden.filter(id => id !== job.id);
  return { ...catalog, hidden: active ? hidden : [...hidden, job.id] };
}
