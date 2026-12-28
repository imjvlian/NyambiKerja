import { create } from 'zustand';
import { AppState } from 'react-native';
import { useEffect, useMemo } from 'react';
import { JOBS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import type { Job } from '@/types';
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

export function useJobs() {
  const catalog = useAppStore(s => s.catalog);
  const now = useCatalogTime();
  return useMemo(() => publicJobs(catalog, JOBS, now), [catalog, now]);
}

export function useEmployer() {
  const user = useAppStore(s => s.user);
  const owner = useAppStore(s => s.user?.role === 'employer' ? s.walletOwner : '');
  const catalog = useAppStore(s => s.catalog);
  const now = useCatalogTime();
  const boosts = useAppStore(s => s.boostedEntries);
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
    jobs, submissions, companyName: user?.name ?? '', draft: catalog.drafts[owner],
    saveDraft: (draft?: JobDraft) => update(current => ({ ...current, drafts: { ...current.drafts, [owner]: draft } })),
    publishJob: (job: Job) => update(current => publish(current, owner, job, Date.now())),
    toggleJob: (id: string, active: boolean) => {
      const job = jobs.find(item => item.id === id);
      return !!job && update(current => toggleListing(current, owner, job, active, Date.now()));
    },
  };
}
