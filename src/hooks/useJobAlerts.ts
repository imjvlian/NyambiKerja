import { useEffect, useMemo } from 'react';
import { AppState } from 'react-native';
import { useJobs } from './useEmployer';
import { useUserSearches } from '@/store/useSearchStore';
import { searchJobs } from '@/utils/searchJobs';
import { sendLocalNotification } from '@/utils/notifications';

const alertType = 'saved-search-match';

/** Check the local catalog on mount and on return to the app. */
export function useJobAlerts() {
  const jobs = useJobs();
  const { ready, ownerKey, saved, markSeen } = useUserSearches();

  useEffect(() => {
    if (!ready || !ownerKey) return;
    function check() {
      const newIds = new Set<string>();
      for (const entry of saved) {
        if (!entry.alerts) continue;
        const matches = searchJobs(jobs, entry.query, entry.category, entry.filters, {
          location: entry.location,
          sort: 'newest',
        });
        const unseen = matches.filter((job) => !entry.seenIds.includes(job.id));
        if (!unseen.length) continue;
        // The store commits synchronously and returns only first-time alerts, even
        // when two saved searches match the same job or the effect runs twice.
        markSeen(entry.id, unseen.map((job) => job.id)).forEach((id) => newIds.add(id));
      }
      if (!newIds.size) return;
      const first = jobs.find((job) => newIds.has(job.id));
      if (!first) return;
      void sendLocalNotification(
        newIds.size === 1 ? 'Lowongan baru untuk Anda' : `${newIds.size} lowongan baru untuk Anda`,
        newIds.size === 1 ? `${first.title} · ${first.company}` : 'Lihat hasil pencarian tersimpan di Notifikasi.',
        { type: alertType },
      );
    }

    if (AppState.currentState === 'active') check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => subscription.remove();
  }, [jobs, ready, ownerKey, saved, markSeen]);
}

export function useJobAlertItems() {
  const jobs = useJobs();
  const { ownerKey, alertJobIds } = useUserSearches();
  return useMemo(() => alertJobIds.flatMap((jobId) => {
    const job = jobs.find((item) => item.id === jobId);
    return job ? [{ id: `job-alert:${ownerKey}:${jobId}`, job }] : [];
  }), [jobs, ownerKey, alertJobIds]);
}
