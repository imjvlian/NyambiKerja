import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import * as Location from 'expo-location';
import type {
  ApplicationStatus,
  AppRating,
  AppUser,
  BoostReach,
  ContentReport,
  GigClaim,
  ReportStatus,
  WalletTransaction,
} from '@/types';

export type ThemeMode = 'light' | 'dark';

interface AppState {
  user: AppUser | null;
  theme: ThemeMode;
  balance: number;
  appliedJobIds: string[];
  claimedGigIds: string[];
  gigClaims: Record<string, GigClaim>;
  applications: Record<string, ApplicationStatus>;
  savedJobIds: string[];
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
  updateProfile: (partial: Pick<AppUser, 'name' | 'email' | 'phone' | 'photo'>) => void;
  setSkills: (skills: string[]) => void;
  markNotificationsRead: (ids: string[]) => void;
  markChatRead: (id: string) => void;
  setLastActiveTabName: (name: string) => void;
  setLocation: (location: string) => void;
  gpsLocation: { lat: number; lng: number; city: string } | null;
  gpsLoading: boolean;
  setGpsLocation: (lat: number, lng: number, city: string) => void;
  requestLocationPermission: () => Promise<boolean>;
  boostJob: (jobId: string, reach: BoostReach) => void;
  addRating: (rating: Omit<AppRating, 'id' | 'date'>) => void;
  addReport: (report: Omit<ContentReport, 'id' | 'date' | 'status'>) => void;
  updateReportStatus: (id: string, status: ReportStatus) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  applyJob: (jobId: string) => void;
  updateApplicationStatus: (jobId: string, applicantId: string, newStatus: ApplicationStatus) => void;
  saveJob: (jobId: string) => void;
  unsaveJob: (jobId: string) => void;
  claimGig: (gigId: string, reward: number, title: string, timeLimitMinutes?: number) => void;
  submitGigProof: (gigId: string, proofUrl: string) => void;
  completeGig: (gigId: string, approved: boolean) => void;
  watchAd: (adId: string, points: number, title: string) => void;
  topUpBalance: (amount: number, method: string, description: string) => boolean;
  withdrawBalance: (amount: number, targetAccount: string, description: string) => boolean;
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
      gigClaims: {},
      applications: {},
      savedJobIds: [],
      watchedAdIds: [],
      transactions: [],
      skills: ['React Native', 'TypeScript', 'Figma'],
      readNotificationIds: [],
      readChatIds: [],
      lastActiveTabName: null,
      location: 'Jakarta',
      gpsLocation: null,
      gpsLoading: false,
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

      setGpsLocation: (lat, lng, city) =>
        set({ gpsLocation: { lat, lng, city }, gpsLoading: false }),

      requestLocationPermission: async () => {
        set({ gpsLoading: true });
        let current = await Location.getForegroundPermissionsAsync();
        if (!current.granted) {
          current = await Location.requestForegroundPermissionsAsync();
        }
        set({ gpsLoading: false });
        return !!current.granted;
      },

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

      updateApplicationStatus: (jobId, applicantId, newStatus) =>
        set((s) => ({
          applications: { ...s.applications, [`${jobId}:${applicantId}`]: newStatus },
        })),

      saveJob: (jobId) =>
        set((s) => (s.savedJobIds.includes(jobId) ? s : { savedJobIds: [...s.savedJobIds, jobId] })),

      unsaveJob: (jobId) =>
        set((s) => ({ savedJobIds: s.savedJobIds.filter((id) => id !== jobId) })),

      claimGig: (gigId, reward, title, timeLimitMinutes = 60) =>
        set((s) => {
          if (s.claimedGigIds.includes(gigId)) return s;
          const now = Date.now();
          const newClaim: GigClaim = {
            status: 'claimed',
            startedAt: now,
            deadlineAt: now + timeLimitMinutes * 60 * 1000,
            reward,
            title,
          };
          return {
            claimedGigIds: [...s.claimedGigIds, gigId],
            gigClaims: {
              ...s.gigClaims,
              [gigId]: newClaim,
            },
          };
        }),

      submitGigProof: (gigId, proofUrl) =>
        set((s) => {
          const claim = s.gigClaims[gigId];
          if (!claim || claim.status !== 'claimed') return s;
          const next: GigClaim = { ...claim, status: 'submitted', proofUrl };
          return {
            gigClaims: {
              ...s.gigClaims,
              [gigId]: next,
            },
          };
        }),

      completeGig: (gigId, approved) =>
        set((s) => {
          const claim = s.gigClaims[gigId];
          if (!claim || (claim.status !== 'submitted' && claim.status !== 'claimed')) return s;
          const next: GigClaim = { ...claim, status: approved ? 'verified' : 'rejected' };
          const updates: Partial<AppState> = {
            gigClaims: { ...s.gigClaims, [gigId]: next },
          };
          if (approved) {
            updates.balance = s.balance + claim.reward;
            updates.transactions = [
              { id: `tx-${Date.now()}`, amount: claim.reward, description: `Pekerjaan sampingan: ${claim.title}`, date: 'Hari ini', kind: 'credit' as const },
              ...s.transactions,
            ];
          }
          return updates;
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

      topUpBalance: (amount, method, description) => {
        if (!amount || amount <= 0) return false;
        set((s) => ({
          balance: s.balance + amount,
          transactions: [
            {
              id: `tx-${Date.now()}`,
              amount,
              description: method ? `${description} via ${method}` : description,
              date: 'Hari ini',
              kind: 'credit' as const,
            },
            ...s.transactions,
          ],
        }));
        return true;
      },

      withdrawBalance: (amount, targetAccount, description) => {
        const current = get();
        if (!amount || amount <= 0) return false;
        if (amount > current.balance) return false;
        set((s) => ({
          balance: s.balance - amount,
          transactions: [
            {
              id: `tx-${Date.now()}`,
              amount,
              description: `${description} ke ${targetAccount}`,
              date: 'Hari ini',
              kind: 'debit' as const,
            },
            ...s.transactions,
          ],
        }));
        return true;
      },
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

/**
 * Hook deteksi lokasi GPS saat ini via expo-location.
 * Memanggil requestLocationPermission, mengambil koordinat saat ini,
 * reverse geocode sederhana untuk nama kota, lalu menyimpan ke store
 * melalui setGpsLocation dan memperbarui location (kota aktif).
 * Mengembalikan { start, gpsLocation, gpsLoading }.
 */
export function useGpsLocation() {
  const gpsLocation = useAppStore((s) => s.gpsLocation);
  const gpsLoading = useAppStore((s) => s.gpsLoading);
  const requestLocationPermission = useAppStore((s) => s.requestLocationPermission);
  const setGpsLocation = useAppStore((s) => s.setGpsLocation);
  const setLocation = useAppStore((s) => s.setLocation);

  const start = useCallback(async () => {
    const granted = await requestLocationPermission();
    if (!granted) return;
    try {
      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      let city = '';
      try {
        const geocode = await Location.reverseGeocodeAsync({
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
        city = geocode?.[0]?.city ?? geocode?.[0]?.region ?? '';
      } catch {
        city = '';
      }
      setGpsLocation(coords.latitude, coords.longitude, city);
      if (city) setLocation(city);
    } catch {
      // Lokasi tidak tersedia atau izin ditolak.
    }
  }, [requestLocationPermission, setGpsLocation, setLocation]);

  return { start, gpsLocation, gpsLoading };
}
