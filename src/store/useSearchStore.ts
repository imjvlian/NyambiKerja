import { localKey } from '@/utils/environment';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMemo, useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { JOB_TYPE_LABELS } from '@/data/options';
import { useAppStore } from '@/store/useAppStore';
import type { AppUser } from '@/types';
import { formatRupiah } from '@/utils/format';
import type { JobFilters, JobSort } from '@/utils/searchJobs';

export interface SearchInput {
  query: string;
  category: string;
  filters: JobFilters;
  location: string;
  sort: JobSort;
}

export interface SearchEntry extends SearchInput {
  id: string;
  name: string;
  alerts: boolean;
  seenIds: string[];
  updatedAt: number;
}

interface UserSearches {
  history: SearchEntry[];
  saved: SearchEntry[];
  alertJobIds: string[];
}

const empty: UserSearches = { history: [], saved: [], alertJobIds: [] };
const useSearchStore = create<{ accounts: Record<string, UserSearches> }>()(
  persist(() => ({ accounts: {} }), {
    name: localKey('nyambi-kerja-searches'),
    storage: createJSONStorage(() => AsyncStorage),
  }),
);

export function searchOwnerKey(user: AppUser | null) {
  return user ? `${user.role}:${(user.authId ?? user.email.trim().toLowerCase())}` : '';
}

const clean = (text: string) => text.trim().replace(/\s+/g, ' ');

// A change in display order does not create a second alert for the same criteria.
export function searchKey({ query, category, location, filters: f }: SearchInput) {
  return JSON.stringify([
    clean(query).toLowerCase(), category, clean(location).toLowerCase(),
    [...f.types].sort(), [...f.education].sort(), [...f.experience].sort(), [...f.modes].sort(),
    f.radiusKm, f.postedDays, f.salary?.unit, f.salary?.min ?? 0, f.salary?.max,
  ]);
}

export function searchName({ query, category, filters: f, location }: SearchInput) {
  const salary = f.salary;
  const detail = [
    clean(query), category === 'Semua' ? '' : category,
    f.types.map((type) => JOB_TYPE_LABELS[type]).join(', '),
    f.modes.join(', '), f.education.join(', '), f.experience.join(', '),
    f.radiusKm ? `${f.radiusKm} km dari ${location}` : '',
    f.postedDays ? `${f.postedDays} hari terakhir` : '',
    salary && (salary.min != null ? `Mulai ${formatRupiah(salary.min)}` : `Hingga ${formatRupiah(salary.max ?? 0)}`),
  ].filter(Boolean);
  return detail.slice(0, 2).join(' · ') || 'Semua lowongan';
}

function actionsFor(ownerKey: string) {
  function update(fn: (data: UserSearches) => UserSearches) {
    if (!ownerKey || !useSearchStore.persist.hasHydrated() ||
        searchOwnerKey(useAppStore.getState().user) !== ownerKey) return;
    const { accounts } = useSearchStore.getState();
    const data = accounts[ownerKey] ?? empty;
    const next = fn(data);
    if (next !== data) useSearchStore.setState({ accounts: { ...accounts, [ownerKey]: next } });
  }

  function put(list: 'history' | 'saved', input: SearchInput, name?: string, alerts?: boolean, seenIds?: string[]) {
    let id: string | undefined;
    update((data) => {
      const key = searchKey(input);
      const old = data[list].find((entry) => searchKey(entry) === key);
      const now = Date.now();
      id = old?.id ?? `${now}-${Math.random().toString(36).slice(2)}`;
      const entry: SearchEntry = {
        query: clean(input.query), location: input.location, category: input.category,
        sort: input.sort, filters: input.filters, id, updatedAt: now,
        name: name?.trim() || old?.name || searchName(input),
        alerts: alerts ?? old?.alerts ?? false,
        seenIds: [...new Set([...(old?.seenIds ?? []), ...(seenIds ?? [])])],
      };
      const items = [entry, ...data[list].filter((item) => item.id !== id)];
      return { ...data, [list]: list === 'history' ? items.slice(0, 12) : items };
    });
    return id;
  }

  function edit(id: string, patch: (entry: SearchEntry) => Partial<SearchEntry>) {
    update((data) => ({
      ...data,
      saved: data.saved.map((entry) => entry.id === id
        ? { ...entry, ...patch(entry), updatedAt: Date.now() } : entry),
    }));
  }

  return {
    remember: (input: SearchInput) => put('history', input),
    clearHistory: () => update((data) => ({ ...data, history: [] })),
    removeHistory: (id: string) => update((data) => ({
      ...data, history: data.history.filter((entry) => entry.id !== id),
    })),
    save: (input: SearchInput, name?: string, alerts?: boolean, seenIds?: string[]) =>
      put('saved', input, name, alerts, seenIds),
    rename: (id: string, name: string) => edit(id, (entry) => ({ name: name.trim() || searchName(entry) })),
    remove: (id: string) => update((data) => ({
      ...data, saved: data.saved.filter((entry) => entry.id !== id),
    })),
    setAlerts: (id: string, enabled: boolean, seenIds: string[] = []) =>
      edit(id, (entry) => ({ alerts: enabled, seenIds: [...new Set([...entry.seenIds, ...seenIds])] })),
    markSeen(id: string, jobIds: string[]) {
      let fresh: string[] = [];
      update((data) => {
        const entry = data.saved.find((item) => item.id === id && item.alerts);
        if (!entry) return data;
        const seen = new Set(entry.seenIds);
        const added = [...new Set(jobIds)].filter((jobId) => !seen.has(jobId));
        if (!added.length) return data;
        fresh = added.filter((jobId) => !data.alertJobIds.includes(jobId));
        return {
          ...data,
          alertJobIds: [...fresh, ...data.alertJobIds].slice(0, 40),
          saved: data.saved.map((item) => item.id === id
            ? { ...item, seenIds: [...item.seenIds, ...added] } : item),
        };
      });
      return fresh;
    },
  };
}

export function useUserSearches() {
  const ownerKey = useAppStore((s) => searchOwnerKey(s.user));
  const data = useSearchStore((s) => s.accounts[ownerKey] ?? empty);
  const hydrated = useSyncExternalStore(
    useSearchStore.persist.onFinishHydration, useSearchStore.persist.hasHydrated, () => false,
  );
  const actions = useMemo(() => actionsFor(ownerKey), [ownerKey]);
  return { ...data, ...actions, ownerKey, ready: hydrated && Boolean(ownerKey) };
}
