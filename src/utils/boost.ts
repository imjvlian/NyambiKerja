import { BOOST_PACKAGES, JOBS } from '../data/mock.ts';
import type { AppUser, BoostReach, Job } from '../types/index';
import { expired, ownsJob, publicJobs, type Catalog } from './catalog.ts';
import { isBoostEffective } from './location.ts';
import { recordEntry, type Wallet } from './wallet.ts';

export interface BoostEntry {
  jobId: string;
  reach: BoostReach;
  expiresAt: number;
}

type BoostState = Wallet & {
  user: Pick<AppUser, 'role'> | null;
  walletOwner: string;
  catalog: Catalog;
  boostedEntries: BoostEntry[];
};

const rates: Record<BoostReach, number> = { national: 1, nearby: 0.8, city: 0.6 };

export function boostPrice(price: number, reach: BoostReach) {
  return Math.round(price * rates[reach] / 1000) * 1000;
}

export function availableReaches(job: Job) {
  return (Object.keys(rates) as BoostReach[]).filter(reach =>
    reach === 'national' || (job.workMode !== 'Remote' && !/\bremote\b/i.test(job.location) && isBoostEffective(reach, job.location, job.location)));
}

export function boostEnd(days: number, now: number) {
  return now + days * 86400000;
}

export function buyBoost(state: BoostState, jobId: string, reach: BoostReach, packageId: string, now: number) {
  const { user, walletOwner, catalog, boostedEntries } = state;
  if (user?.role !== 'employer' || !walletOwner || !ownsJob(catalog, walletOwner, jobId)) return;
  const job = publicJobs(catalog, JOBS, now).find(item => item.id === jobId);
  const plan = BOOST_PACKAGES.find(item => item.id === packageId);
  if (!job || !plan || !availableReaches(job).includes(reach)) return;
  const expiresAt = boostEnd(plan.days, now);
  const active = boostedEntries.filter(entry => entry.expiresAt > now);
  if (expired(job, expiresAt) || active.some(entry => entry.jobId === jobId)) return;
  const charge = recordEntry(state, {
    kind: 'debit', amount: boostPrice(plan.price, reach),
    description: 'Boost ' + plan.days + ' hari · ' + job.title,
  }, now);
  if (!charge) return;
  return { ...charge, boostedEntries: [...active, { jobId, reach, expiresAt }] };
}
