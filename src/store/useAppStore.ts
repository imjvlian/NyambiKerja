import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AppRating, AppUser, BoostReach, ContentReport, ReportStatus, WalletTransaction } from '@/types';

export type ThemeMode = 'light' | 'dark';

interface AppState {
  user: AppUser | null;
  theme: ThemeMode;
  balance: number;
  appliedJobIds: string[];
  claimedGigIds: string[];
  watchedAdIds: string[];
  transactions: WalletTransaction[];
  skills: string[];
  readNotificationIds: string[];
  readChatIds: string[];
  lastActiveTabName: string | null;
  location: string;
  boostedEntries: { jobId: string; reach: BoostReach }[];
  ratings: AppRating[];
  reports: ContentReport[];
  login: (user: AppUser) => void;
  logout: () => void;
  updateProfile: (partial: Pick<AppUser, 'name' | 'email'>) => void;
  setSkills: (skills: string[]) => void;
  markNotificationsRead: (ids: string[]) => void;
  markChatRead: (id: string) => void;
  setLastActiveTabName: (name: string) => void;
  setLocation: (location: string) => void;
  boostJob: (jobId: string, reach: BoostReach) => void;
  addRating: (rating: Omit<AppRating, 'id' | 'date'>) => void;
  addReport: (report: Omit<ContentReport, 'id' | 'date' | 'status'>) => void;
  updateReportStatus: (id: string, status: ReportStatus) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  applyJob: (jobId: string) => void;
  claimGig: (gigId: string, reward: number, title: string) => void;
  watchAd: (adId: string, points: number, title: string) => void;
}

function seedFor(user: AppUser): Pick<AppState, 'balance' | 'transactions'> {
  if (user.role === 'admin') {
    return { balance: 0, transactions: [] };
  }
  if (user.role === 'employer') {
    return {
      balance: 12500000,
      transactions: [
        { id: 'seed-e1', amount: 5000000, description: 'Pengisian saldo perusahaan', date: '25 Des 2026', kind: 'credit' },
        { id: 'seed-e2', amount: 200000, description: 'Bayar pekerjaan sampingan (batch)', date: '24 Des 2026', kind: 'debit' },
      ],
    };
  }
  return {
    balance: 65000,
    transactions: [
      { id: 'seed-s1', amount: 50000, description: 'Gaji Mobile App Developer', date: '20 Des 2026', kind: 'credit' },
      { id: 'seed-s2', amount: 15000, description: 'Pekerjaan sampingan: mengikuti Instagram', date: '19 Des 2026', kind: 'credit' },
    ],
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      theme: 'light',
      balance: 0,
      appliedJobIds: [],
      claimedGigIds: [],
      watchedAdIds: [],
      transactions: [],
      skills: ['React Native', 'TypeScript', 'Figma'],
      readNotificationIds: [],
      readChatIds: [],
      lastActiveTabName: null,
      location: 'Jakarta',
      boostedEntries: [],
      ratings: [],
      reports: [
        {
          id: 'seed-report-1',
          targetKind: 'job',
          targetId: 'job-3',
          targetTitle: 'Content Writer — Media Nusantara',
          reason: 'Spam',
          description: 'Lowongan yang sama diterbitkan berulang kali dalam waktu singkat.',
          date: '24 Des 2026',
          status: 'pending',
        },
      ],

      login: (user) => {
        const previous = get().user;
        const sameRole = previous?.role === user.role;
        set({
          user,
          ...(sameRole ? {} : seedFor(user)),
        });
      },

      logout: () => set({ user: null }),

      updateProfile: (partial) =>
        set((s) => ({ user: s.user ? { ...s.user, ...partial } : s.user })),

      setSkills: (skills) => set({ skills }),

      markNotificationsRead: (ids) =>
        set((s) => ({ readNotificationIds: Array.from(new Set([...s.readNotificationIds, ...ids])) })),

      markChatRead: (id) =>
        set((s) => (s.readChatIds.includes(id) ? s : { readChatIds: [...s.readChatIds, id] })),

      setLastActiveTabName: (name) =>
        set((s) => (s.lastActiveTabName === name ? s : { lastActiveTabName: name })),

      setLocation: (location) => set({ location }),

      boostJob: (jobId, reach) =>
        set((s) => ({
          boostedEntries: [...s.boostedEntries.filter((e) => e.jobId !== jobId), { jobId, reach }],
        })),

      addRating: (rating) =>
        set((s) => ({
          ratings: [
            ...s.ratings.filter((r) => !(r.targetKind === rating.targetKind && r.targetKey === rating.targetKey)),
            { ...rating, id: `rating-${Date.now()}`, date: 'Hari ini' },
          ],
        })),

      addReport: (report) =>
        set((s) => ({
          reports: [{ ...report, id: `report-${Date.now()}`, date: 'Hari ini', status: 'pending' as ReportStatus }, ...s.reports],
        })),

      updateReportStatus: (id, status) =>
        set((s) => ({ reports: s.reports.map((r) => (r.id === id ? { ...r, status } : r)) })),

      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),

      applyJob: (jobId) =>
        set((s) => (s.appliedJobIds.includes(jobId) ? s : { appliedJobIds: [...s.appliedJobIds, jobId] })),

      claimGig: (gigId, reward, title) =>
        set((s) => {
          if (s.claimedGigIds.includes(gigId)) return s;
          return {
            claimedGigIds: [...s.claimedGigIds, gigId],
            balance: s.balance + reward,
            transactions: [
              { id: `tx-${Date.now()}`, amount: reward, description: `Pekerjaan sampingan: ${title}`, date: 'Hari ini', kind: 'credit' as const },
              ...s.transactions,
            ],
          };
        }),

      watchAd: (adId, points, title) =>
        set((s) => {
          if (s.watchedAdIds.includes(adId)) return s;
          return {
            watchedAdIds: [...s.watchedAdIds, adId],
            balance: s.balance + points,
            transactions: [
              { id: `tx-${Date.now()}`, amount: points, description: `Task iklan: ${title}`, date: 'Hari ini', kind: 'credit' as const },
              ...s.transactions,
            ],
          };
        }),
    }),
    {
      name: 'nyambi-kerja-store',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

/** True once the persisted store finished rehydrating from AsyncStorage. */
export function useStoreHydrated(): boolean {
  const [hydrated, setHydrated] = useState(() => useAppStore.persist.hasHydrated());
  useEffect(() => {
    if (hydrated) return;
    const unsub = useAppStore.persist.onFinishHydration(() => setHydrated(true));
    return unsub;
  }, [hydrated]);
  return hydrated;
}
