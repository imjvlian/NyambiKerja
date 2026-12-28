import { normalizeCompany, companyError, type Company } from '@/utils/company';
import { ownsGig, pendingProofs, publishTask, tasks } from '@/utils/tasks';
import { create } from 'zustand';
import { AppState } from 'react-native';
import { useEffect, useMemo } from 'react';
import { GIGS, JOBS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import type { Gig, Job } from '@/types';
import type { JobDraft } from '@/utils/jobEditor';
import { expired, ownsJob, publicJobs, publish, toggleListing, type Catalog } from '@/utils/catalog';

export const useCatalogTime = create<number>(() => Date.now());

export function useCatalogClock() {
  useEffect(() => {
    const refresh = () => useCatalogTime.setState(Date.now());
    refresh();
    const timer = setInterval(refresh, 60000);
    const listener = AppState.addEventListener('change', refresh);
    return () => { clearInterval(timer); listener.remove(); };
  }, []);
}

export function useBoosts() {
  const entries = useAppStore(s => s.boostedEntries);
  const now = useCatalogTime();
  return useMemo(() => entries.filter(entry => entry.expiresAt > now), [entries, now]);
}

export function useJobs() {
  const catalog = useAppStore(s => s.catalog);
  const now = useCatalogTime();
  return useMemo(() => publicJobs(catalog, JOBS, now), [catalog, now]);
}

function useTasks() {
  const catalog = useAppStore(s => s.catalog);
  const wallets = useAppStore(s => s.wallets);
  const gigClaims = useAppStore(s => s.gigClaims);
  const now = useCatalogTime();
  return useMemo(() => tasks(catalog, GIGS, wallets, { gigClaims }, now), [catalog, wallets, gigClaims, now]);
}

export function useGigs() {
  const rows = useTasks();
  const claims = useAppStore(s => s.gigClaims);
  return useMemo(() => rows.filter(row => claims[row.id] || (row.active && row.remainingQuota > 0)), [rows, claims]);
}

export function useEmployer() {
  const user = useAppStore(s => s.user);
  const owner = useAppStore(s => s.user?.role === 'employer' ? s.walletOwner : '');
  const catalog = useAppStore(s => s.catalog);
  const now = useCatalogTime();
  const wallets = useAppStore(s => s.wallets);
  const company = catalog.companies?.[owner];
  const proofs = pendingProofs(catalog, owner, wallets);
  const gigs = useTasks().filter(g => !g.id.startsWith('gig-') && ownsGig(catalog, owner, g.id));
  const boosts = useBoosts();
  const records = useAppStore(s => s.submissions);
  const submissions = records.filter(record => ownsJob(catalog, owner, record.jobId));
  const mine = catalog.listings.filter(row => row.owner === owner).map(row => row.job);
  const jobs = [...mine, ...JOBS].map(job => ({
    ...job, active: !catalog.hidden.includes(job.id), expired: expired(job, now),
    sample: job.id.startsWith('job-'), boosted: boosts.some(entry => entry.jobId === job.id),
    applicantCount: submissions.filter(item => item.jobId === job.id).length,
  }));

  function update(change: (current: Catalog) => Catalog | undefined) {
    const state = useAppStore.getState();
    if (!owner || state.walletOwner !== owner || state.user?.role !== 'employer') return false;
    const next = change(state.catalog);
    if (!next) return false;
    useAppStore.setState({ catalog: next });
    return true;
  }

  return {
    gigs, proofs, proofCount: proofs.filter(p => !p.gigId.startsWith('gig-')).length,
    publishGig: (gig: Gig) => update(current => publishTask(current, owner, gig, useAppStore.getState().balance, Date.now())),
    toggleGig: (id: string, active: boolean) => update(current => {
      const gig = gigs.find(item => item.id === id);
      if (!gig || !ownsGig(current, owner, id) || (active && (!gig.remainingQuota ||
        gig.remainingQuota * gig.reward > useAppStore.getState().balance))) return;
      return { ...current, tasks: current.tasks?.map(row => row.gig.id === id ? { ...row, active } : row) };
    }),
    jobs, submissions, company, companyName: company?.name ?? user?.name ?? '', draft: catalog.drafts[owner],
    saveCompany: (value: Company) => update(current => {
      if (companyError(value)) return;
      return { ...current, companies: { ...current.companies, [owner]: normalizeCompany(value) } };
    }),
    saveDraft: (draft?: JobDraft) => update(current => ({ ...current, drafts: { ...current.drafts, [owner]: draft } })),
    publishJob: (job: Job) => update(current => publish(current, owner, job, Date.now())),
    toggleJob: (id: string, active: boolean) => {
      const job = jobs.find(item => item.id === id);
      return !!job && update(current => toggleListing(current, owner, job, active, Date.now()));
    },
  };
}
