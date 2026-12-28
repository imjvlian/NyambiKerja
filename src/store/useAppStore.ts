import { ledgerSnapshot, type LedgerRow } from '@/utils/simLedger';
import type { Withdrawal } from '@/utils/withdrawals';
import { accountProject, type ProjectPost } from '@/utils/projectSync';
import { taskSnapshot, type Proof } from '@/utils/taskSync';
import { fetchTasks, writeTask, type TaskOperation } from '@/lib/tasks';
import { advanceRemote, loadRecruitment, submitRemote } from '@/lib/recruitment';
import { listing, submission } from '@/utils/recruitmentSync';
import { readDetails, type ProfilePatch } from '@/utils/profileData';
import { clientFor, ensureResume } from '@/lib/media';
import { buyBoost, type BoostEntry } from '@/utils/boost';
import { ownsGig, tasks } from '@/utils/tasks';
import { emptyCatalog, ownsJob, publicJobs, type Catalog } from '@/utils/catalog';
import { GIGS, JOBS } from '@/data/mock';
import { requestWithdrawal, resolveWithdrawal } from '@/utils/withdrawals';
import { validTopUp } from '@/utils/walletInput';
import { emptyWallet, migrateWallet, recordEntry, rewardAd, settleGig, switchWallet, type WalletSession } from '@/utils/wallet';
import { bindNotificationAccount } from '@/store/notificationSettings';
import type { Thread } from '@/utils/chats';
import { canAdd, ownerKey, type Project } from '@/utils/projects';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import * as Location from 'expo-location';
import { APPLICATION_STATUS_LABELS } from '@/types';
import { removeResume } from '@/utils/resumeFile';
import { advance, applicationError, reminderTime, type RecruitmentAction, type Submission } from '@/utils/recruitment';
import { File, Paths } from 'expo-file-system';
import type {
  ApplicationStatus,
  AppRating,
  AppUser,
  BoostReach,
  ContentReport,
  GigClaim,
  Job,
  PortfolioItem,
  ReportStatus,
} from '@/types';
import { cancelInterview, scheduleInterview, sendLocalNotification } from '@/utils/notifications';

export type ThemeMode = 'light' | 'dark';

interface AppState extends WalletSession {
  catalog: Catalog;
  user: AppUser | null;
  theme: ThemeMode;
  appliedJobIds: string[];
  projects: Project[];
  withdrawalRequests?: Withdrawal[];
  walletSync?: 'loading' | 'failed' | 'ready';
  projectPosts?: ProjectPost[];
  projectSync?: 'loading' | 'ready' | 'failed';
  saveProject: (next: Project, previous?: Project) => boolean;
  submissions: Submission[];
  remoteProofs?: Proof[];
  taskSync?: 'loading' | 'ready' | 'failed';
  recruitmentSync?: 'loading' | 'ready' | 'failed';
  toggleReminder: (id: string) => Promise<boolean>;
  changeSubmission: (id: string, action: RecruitmentAction) => Promise<boolean>;
  applicantKey?: string;
  applications: Record<string, ApplicationStatus>;
  savedJobIds: string[];
  skills: string[];
  portfolios: PortfolioItem[];
  readNotificationIds: string[];
  inboxes: Record<string, Thread[]>;
  chatSync?: 'loading' | 'ready' | 'failed';
  lastActiveTabName: string | null;
  pushToken: string | null;
  setPushToken: (token: string | null) => void;
  location: string;
  boostedEntries: BoostEntry[];
  ratings: AppRating[];
  reports: ContentReport[];
  dashboard?: { accounts: number; boosts: number; items: ModerationItem[] };
  moderationFailed?: boolean;
  logout: () => void;
  updateProfile: (partial: Partial<Omit<AppUser, 'role' | 'authId'>>) => void;
  markNotificationsRead: (ids: string[]) => void;
  setLastActiveTabName: (name: string) => void;
  setLocation: (location: string) => void;
  gpsLocation: { lat: number; lng: number; city: string } | null;
  gpsLoading: boolean;
  setGpsLocation: (lat: number, lng: number, city: string) => void;
  requestLocationPermission: () => Promise<boolean>;
  boostJob: (jobId: string, reach: BoostReach, packageId: string) => Promise<boolean>;
  addRating: (rating: Omit<AppRating, 'id' | 'date'>) => void;
  addReport: (report: Omit<ContentReport, 'id' | 'date' | 'status'>) => Promise<boolean>;
  updateReportStatus: (id: string, status: ReportStatus) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  applyJob: (job: Job, letter: string, attach: boolean) => Promise<string | undefined>;
  updateApplicationStatus: (jobId: string, applicantId: string, newStatus: ApplicationStatus) => void;
  saveJob: (jobId: string) => void;
  unsaveJob: (jobId: string) => void;
  claimGig: (gigId: string) => Promise<boolean>;
  submitGigProof: (gigId: string, proofUrl: string) => Promise<boolean>;
  completeGig: (worker: string, gigId: string, approved: boolean) => Promise<boolean>;
  watchAd: (adId: string, points: number, title: string) => Promise<boolean>;
  topUpBalance: (amount: number, method: string, description: string, token?: string) => Promise<boolean>;
  reviewWithdrawal: (id: string, approve: boolean, reason?: string) => Promise<boolean>;
  withdrawBalance: (amount: number, targetAccount: string, description: string, token?: string) => Promise<boolean>;
}

export const useAppStore = create<AppState>()(
  persist<AppState>(
    (set, get) => ({
      user: null,
      theme: 'light',
      catalog: emptyCatalog(),
      ...emptyWallet(),
      wallets: {},
      walletOwner: '',
      appliedJobIds: [],
      projects: [],
      saveProject: (next, previous) => {
        const { user, projects } = get();
        if (!user || user.authId || ownerKey(user) !== next.owner) return false;
        if (previous) {
          if (previous.id !== next.id || previous.owner !== next.owner || !projects.includes(previous)) return false;
          set({ projects: projects.map(item => item === previous ? { ...next, updatedAt: Date.now() } : item) });
        } else {
          if (!canAdd(projects, next)) return false;
          set({ projects: [next, ...projects] });
        }
        if (!previous || next.status !== previous.status || next.price !== previous.price) {
          void sendLocalNotification('Proyek freelance', 'Ada pembaruan di proyek Anda.', { type: 'project_updated' });
        }
        return true;
      },
      submissions: [],
      applications: {},
      savedJobIds: [],
      skills: ['React Native', 'TypeScript', 'Figma'],
      portfolios: [],
      readNotificationIds: [],
      inboxes: {},
      lastActiveTabName: null,
      pushToken: null,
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

      logout: () => {
        try {
          removeResume(get().user?.resume, get().user?.authId);
        } catch {
          console.warn('Salinan CV tidak dapat dibersihkan saat keluar.');
        }
        const connected = !!get().user?.authId;
        set({ user: null, ...switchWallet(get(), null) });
        if (connected) {
          useAppStore.persist.setOptions({ name: 'nyambi-kerja-guest' });
          set({ ...useAppStore.getInitialState(), theme: get().theme }, true);
        }
      },

      updateProfile: (partial) =>
        set((s) => ({ user: s.user ? { ...s.user, ...partial } : s.user })),

      markNotificationsRead: (ids) =>
        set((s) => ({ readNotificationIds: Array.from(new Set([...s.readNotificationIds, ...ids])) })),

      setLastActiveTabName: (name) =>
        set((s) => (s.lastActiveTabName === name ? s : { lastActiveTabName: name })),

      setPushToken: (pushToken) => set({ pushToken }),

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

      boostJob: async (jobId, reach, packageId) => {
        if (get().user?.authId) return changeWallet({ kind: 'boost', job: jobId, plan: packageId, reach });
        const next = buyBoost(get(), jobId, reach, packageId, Date.now());
        if (!next) return false;
        set(next);
        return true;
      },

      addRating: (rating) =>
        set((s) => ({
          ratings: [
            ...s.ratings.filter((r) => !(r.targetKind === rating.targetKind && r.targetKey === rating.targetKey)),
            { ...rating, id: `rating-${Date.now()}`, date: 'Hari ini' },
          ],
        })),

      addReport: async report => {
        const account = get().user?.authId;
        if (account) {
          try {
            const client = await clientFor(account);
            const { error } = await client.rpc('report_content', {
              category: report.targetKind, subject: report.targetId, reason_text: report.reason, details: report.description,
            });
            if (error) return false;
            await refreshModeration();
            return true;
          } catch { return false; }
        }
        set((s) => ({
          reports: [{ ...report, id: `report-${Date.now()}`, date: 'Hari ini', status: 'pending' as ReportStatus }, ...s.reports],
        }));
        return true;
      },

      updateReportStatus: (id, status) => {
        if (!get().user?.authId) set((s) => ({ reports: s.reports.map((r) => (r.id === id ? { ...r, status } : r)) }));
      },

      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),

      applyJob: async (job, letter, attach) => {
        const { user, skills, appliedJobIds, applicantKey } = get();
        const jobId = job.id;
        const available = () => publicJobs(get().catalog, user?.authId ? [] : JOBS, Date.now()).some(item => item.id === job.id);
        if (!available()) return 'Lowongan sudah berubah atau ditutup.';
        const error = applicationError(user, job, appliedJobIds.includes(jobId));
        if (error || !user) return error ?? 'Silakan masuk kembali.';
        if (user.authId) {
          if (attach && !user.resume) return 'CV belum tersedia.';
          try {
            const record = await submitRemote(user.authId, jobId, letter, attach ? user.resume : undefined);
            if (get().user?.authId !== user.authId) return 'Sesi berubah.';
            set(s => ({ appliedJobIds: [...new Set([...s.appliedJobIds, jobId])],
              submissions: [record, ...s.submissions.filter(x => x.id !== record.id)] }));
            return;
          } catch {
            void refreshRecruitment();
            return 'Pengiriman belum terkonfirmasi. Periksa riwayat lamaran dan koneksi Anda.';
          }
        }
        const submittedAt = Date.now();
        const id = 'app-' + submittedAt + '-' + Math.random().toString(36).slice(2);
        const owner = applicantKey ?? user.email.trim().toLowerCase();
        const file = attach ? new File(Paths.document, id + '.pdf') : undefined;
        if (file) {
          if (!user.resume) return 'CV belum tersedia.';
          try {
            await (await ensureResume(user.authId, user.resume)).copy(file);
            if (file.size !== user.resume.size) throw new Error('Incomplete copy');
          } catch {
            if (file.exists) file.delete();
            return 'CV tidak dapat disalin. Ganti CV atau lanjutkan tanpa lampiran.';
          }
        }
        if (!available() || get().user !== user || get().appliedJobIds.includes(jobId)) {
          if (file?.exists) file.delete();
          return 'Profil atau lamaran telah berubah.';
        }
        const record: Submission = {
          id, jobId, owner, submittedAt, skills, name: user.name, email: user.email, letter: letter.trim(),
          title: job.title, company: job.company, attachment: attach ? user.resume?.name : undefined,
        };
        set(s => ({ applicantKey: owner, appliedJobIds: [...s.appliedJobIds, jobId], submissions: [record, ...s.submissions] }));
        void sendLocalNotification('Lamaran tercatat', 'Lamaran disimpan di perangkat ini.', {
          type: 'job_applied',
          jobId,
        });
      },

      toggleReminder: async id => {
        const { user, submissions, applicantKey } = get();
        const item = submissions.find(x => x.id === id);
        if (!item || user?.role !== 'job_seeker' || item.owner !== applicantKey) return false;
        const at = reminderTime(item, Date.now());
        if (!at) return false;
        let reminderId: string | undefined;
        if (item.reminderId) await cancelInterview(item.reminderId);
        else {
          reminderId = await scheduleInterview(at);
          if (!reminderId) return false;
        }
        if (!get().submissions.includes(item) || get().user !== user) {
          if (reminderId) await cancelInterview(reminderId);
          return false;
        }
        set(s => ({ submissions: s.submissions.map(x => x === item ? { ...x, reminderId } : x) }));
        return true;
      },

      changeSubmission: async (id, action) => {
        const { user, submissions, applicantKey } = get();
        const item = submissions.find(x => x.id === id);
        if (!user || !item || (user.role === 'job_seeker' && item.owner !== applicantKey)) return false;
        if (user.role === 'employer' && !ownsJob(get().catalog, get().walletOwner, item.jobId)) return false;
        let updated = advance(item, action, user.role, Date.now());
        if (updated === item) return false;
        if (user.authId) {
          try {
            updated = await advanceRemote(user.authId, item, action);
            if (get().user?.authId !== user.authId) return false;
          } catch {
            void refreshRecruitment();
            return false;
          }
        }
        if (item.reminderId) void cancelInterview(item.reminderId).catch(() => console.warn('Pengingat lama belum dibatalkan.'));
        set(s => ({ submissions: s.submissions.map(x => x.id === id ? updated : x) }));
        void sendLocalNotification('Perubahan lamaran', 'Lihat status terbaru di daftar lamaran.', {
          type: 'application_status_updated',
        });
        return true;
      },

      updateApplicationStatus: (jobId, applicantId, newStatus) => {
        set((s) => ({
          applications: { ...s.applications, [`${jobId}:${applicantId}`]: newStatus },
        }));
        const label = APPLICATION_STATUS_LABELS[newStatus] ?? newStatus;
        void sendLocalNotification(`Status lamaran diperbarui: ${label}`, `Status lamaran kini: ${label}.`, {
          type: 'application_status_updated',
          jobId,
          applicantId,
          status: newStatus,
        });
      },

      saveJob: (jobId) =>
        set((s) => (s.savedJobIds.includes(jobId) ? s : { savedJobIds: [...s.savedJobIds, jobId] })),

      unsaveJob: (jobId) =>
        set((s) => ({ savedJobIds: s.savedJobIds.filter((id) => id !== jobId) })),

      claimGig: async (gigId) => {
        const state = get();
        if (state.user?.role !== 'job_seeker' || state.claimedGigIds.includes(gigId)) return false;
        const now = Date.now();
        if (state.user.authId) return changeTask('claim_task', { target: gigId });
        const gig = tasks(state.catalog, GIGS, state.wallets, state, now).find(item => item.id === gigId);
        if (!gig?.active || !gig.remainingQuota) return false;
        const claim: GigClaim = {
          status: 'claimed', startedAt: now, deadlineAt: now + (gig.timeLimitMinutes ?? 60) * 60000,
          reward: gig.reward, title: gig.title,
        };
        set({
          claimedGigIds: [...state.claimedGigIds, gigId],
          gigClaims: { ...state.gigClaims, [gigId]: claim },
        });
        return true;
      },

      submitGigProof: async (gigId, proofUrl) => {
        const claim = get().gigClaims[gigId];
        if (get().user?.role !== 'job_seeker' || !proofUrl.trim() || claim?.status !== 'claimed' || claim.deadlineAt <= Date.now()) return false;
        if (get().user?.authId) return changeTask('submit_proof', { target: gigId }, proofUrl);
        set((s) => ({
          gigClaims: {
            ...s.gigClaims,
            [gigId]: { ...claim, status: 'submitted' as const, proofUrl },
          },
        }));
        void sendLocalNotification('Bukti tugas terkirim, menunggu verifikasi', 'Bukti tugasmu sudah terkirim dan sedang menunggu verifikasi.', {
          type: 'gig_proof_submitted',
          gigId,
        });
        return true;
      },

      completeGig: async (worker, gigId, approved) => {
        const state = get();
        if (state.user?.role !== 'employer') return false;
        if (!ownsGig(state.catalog, state.walletOwner, gigId)) return false;
        if (state.user.authId) return changeTask('review_proof', { target: gigId, claimant: worker, approved });
        const updates = settleGig(state, worker, gigId, approved);
        if (!updates) return false;
        set(updates);
        void sendLocalNotification(
          approved ? 'Bukti tugas disetujui' : 'Bukti tugas ditolak',
          approved ? 'Pembayaran simulasi tercatat di dompet.' : 'Tidak ada perubahan saldo.',
          { type: approved ? 'gig_approved' : 'gig_rejected', gigId },
        );
        return true;
      },

      watchAd: async (adId, points, title) => {
        const state = get();
        if (state.user?.role !== 'job_seeker') return false;
        if (state.user.authId) return changeWallet({ kind: 'ad', ad: adId });
        const updates = rewardAd(state, adId, points, title);
        if (updates) set(updates);
        return !!updates;
      },

      topUpBalance: async (amount, method, _description, token) => {
        if (get().user?.authId) return changeWallet({ kind: 'topup', amount, method }, token);
        const state = get();
        if (!state.walletOwner || !validTopUp(amount, method, state.balance)) return false;
        const updates = recordEntry(state, { amount, kind: 'credit', method, description: 'Isi saldo' });
        if (!updates) return false;
        set(updates);
        void sendLocalNotification('Isi saldo simulasi', 'Saldo dompet bertambah.', { type: 'wallet_top_up' });
        return true;
      },

      withdrawBalance: async (amount, targetAccount, _description, token) => {
        if (get().user?.authId) return changeWallet({ kind: 'withdraw', amount, target: targetAccount }, token);
        const state = get();
        if (!state.walletOwner) return false;
        const updates = requestWithdrawal(state, amount, targetAccount);
        if (!updates) return false;
        set(updates);
        void sendLocalNotification('Pengajuan penarikan', 'Saldo ditahan hingga admin meninjau pengajuan.', { type: 'wallet_withdraw' });
        return true;
      },

      reviewWithdrawal: async (id, approve, reason) => {
        if (get().user?.authId) return changeWallet({ target: id, approve, reason_text: reason ?? null });
        const state = get();
        if (state.user?.role !== 'admin') return false;
        const wallets = resolveWithdrawal(state.wallets, id, approve, reason);
        if (!wallets) return false;
        set({ wallets });
        return true;
      },

    }),
    {
      name: 'nyambi-kerja-store',
      version: 1,
      migrate: (saved, version) => {
        const state = saved as AppState;
        return version === 0 ? { ...state, ...migrateWallet(state) } : state;
      },
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

// Only open an account cache after checking the identity and role with Auth.
export async function openAccount(profile: AppUser, details: ProfilePatch) {
  if (!profile.authId) throw new Error('Missing account ID');
  const name = 'nyambi-kerja-account-' + profile.authId + '-' + profile.role;
  const { storage, version } = useAppStore.persist.getOptions();
  const stored = await storage?.getItem(name);
  const cache = stored && stored.version === version ? stored.state as Partial<AppState> : undefined;
  const initial = useAppStore.getInitialState();
  const remote = readDetails(profile, details);
  const user = { ...remote.profile, letterDrafts: cache?.user?.letterDrafts };
  const state = { ...initial, theme: useAppStore.getState().theme, ...cache };
  const wallet = switchWallet(state, user);
  const catalog = { ...state.catalog, tasks: [], listings: [], hidden: [], companies: { ...state.catalog.companies } };
  if (remote.company) catalog.companies[wallet.walletOwner] = remote.company;
  else delete catalog.companies[wallet.walletOwner];
  useAppStore.persist.setOptions({ name });
  useAppStore.setState({
    ...state, user, ...wallet, catalog, applicantKey: profile.authId,
    reports: [], dashboard: undefined, moderationFailed: false,
    walletSync: 'loading', balance: 0, transactions: [], boostedEntries: [], watchedAdIds: [], withdrawalRequests: [],
    chatSync: 'loading',
    inboxes: { [wallet.walletOwner]: (state.inboxes[wallet.walletOwner] ?? []).filter(t => /^[a-f0-9-]{36}$/.test(t.id)) },
    projectSync: 'loading', projects: [], projectPosts: [],
    taskSync: 'loading', remoteProofs: [], gigClaims: {}, claimedGigIds: [],
    recruitmentSync: 'loading', appliedJobIds: [],
    submissions: (state.submissions ?? []).filter(item => item.owner === profile.authId && !!item.reminderId),
    skills: remote.skills, location: remote.location ?? state.location, portfolios: remote.portfolios,
    gpsLoading: false, lastActiveTabName: null,
  }, true);
}

export interface ModerationItem {
  id: string; title: string; company: string; blocked: boolean; active: boolean; kind: 'job' | 'gig';
}

let moderationRevision = 0;
export async function refreshModeration() {
  const user = useAppStore.getState().user;
  const account = user?.authId;
  if (!account) return;
  const request = ++moderationRevision;
  try {
    const client = await clientFor(account);
    const { data, error } = await client.from('content_reports').select('*').order('created', { ascending: false });
    if (error) throw error;
    const stats = user.role === 'admin' ? await client.rpc('moderation_dashboard') : undefined;
    if (stats?.error) throw stats.error;
    if (request !== moderationRevision || account !== useAppStore.getState().user?.authId) return;
    useAppStore.setState({ moderationFailed: false, dashboard: stats?.data, reports: data.map(row => ({
      id: row.id, targetKind: row.kind, targetId: row.target, targetTitle: row.title, reason: row.reason,
      description: row.description, status: row.status, date: new Date(row.created).toLocaleDateString('id-ID'),
    })) });
  } catch {
    if (request === moderationRevision && account === useAppStore.getState().user?.authId) useAppStore.setState({ moderationFailed: true });
  }
}

export async function moderate(kind: string, target: string, block: boolean, report?: string) {
  const user = useAppStore.getState().user;
  if (!user?.authId || user.role !== 'admin') return false;
  try {
    const client = await clientFor(user.authId);
    const { error } = await client.rpc('moderate_content', { category: kind, subject: target,
      block_content: block, report_id: report ?? null });
    return !error;
  } catch {
    return false;
  } finally {
    await Promise.all([refreshModeration(),refreshRecruitment(),refreshTasks()]);
  }
}

let walletRevision = 0;
export async function refreshWallet() {
  const account = useAppStore.getState().user?.authId;
  if (!account) return;
  const request = ++walletRevision;
  try {
    const client = await clientFor(account);
    const entries: LedgerRow[] = [];
    for (;;) {
      const { data, error } = await client.from('sim_entries').select('*').order('created').order('id')
        .range(entries.length, entries.length + 199);
      if (error) throw error;
      entries.push(...data);
      if (data.length < 200) break;
    }
    const { data, error } = await client.from('job_boosts').select('*');
    if (error) throw error;
    const state = useAppStore.getState();
    if (request !== walletRevision || account !== state.user?.authId) return;
    useAppStore.setState({
      ...ledgerSnapshot(entries, account, state.user.role === 'admin'), walletSync: 'ready',
      boostedEntries: data.map(row => ({ jobId: row.job_id, reach: row.reach, expiresAt: Date.parse(row.expires) })),
    });
  } catch {
    if (request === walletRevision && account === useAppStore.getState().user?.authId) useAppStore.setState({ walletSync: 'failed' });
  }
}

async function changeWallet(action: Record<string, unknown>, token = Date.now() + '-' + Math.random().toString(36).slice(2)): Promise<boolean> {
  const account = useAppStore.getState().user?.authId;
  if (!account) return false;
  try {
    const client = await clientFor(account);
    const { error } = action.kind ? await client.rpc('simulate_wallet', { token, action })
      : await client.rpc('resolve_sim_withdrawal', action);
    if (error) throw error;
    return useAppStore.getState().user?.authId === account;
  } catch {
    return false;
  } finally {
    if (useAppStore.getState().user?.authId === account) await refreshWallet();
  }
}

let projectRevision = 0;
export async function refreshProjects() {
  const account = useAppStore.getState().user?.authId;
  if (!account) return;
  const request = ++projectRevision;
  try {
    const client = await clientFor(account);
    const [posts, rows] = await Promise.all([
      client.from('project_posts').select('*').eq('active', true).order('created', { ascending: false }),
      client.from('freelance_projects').select('*').order('updated', { ascending: false }),
    ]);
    if (posts.error || rows.error) throw Error('Project refresh failed');
    const state = useAppStore.getState();
    if (request !== projectRevision || account !== state.user?.authId) return;
    useAppStore.setState({ projectSync: 'ready', projectPosts: posts.data,
      projects: rows.data.map(row => accountProject(row, account, state.walletOwner)) });
  } catch {
    if (request === projectRevision && account === useAppStore.getState().user?.authId) {
      useAppStore.setState({ projectSync: 'failed' });
    }
  }
}

let taskRevision = 0;
export async function refreshTasks() {
  const account = useAppStore.getState().user?.authId;
  if (!account) return;
  const request = ++taskRevision;
  try {
    const data = await fetchTasks(account);
    const state = useAppStore.getState();
    if (account !== state.user?.authId || request !== taskRevision) return;
    const { tasks, proofs, ...snapshot } = taskSnapshot(data, account, state.walletOwner, state.balance, state.transactions);
    useAppStore.setState({ ...snapshot, catalog: { ...state.catalog, tasks }, remoteProofs: proofs, taskSync: 'ready' });
  } catch {
    if (request === taskRevision && account === useAppStore.getState().user?.authId) useAppStore.setState({ taskSync: 'failed' });
  }
}

const inFlight = new Set<string>();
export async function changeTask(operation: TaskOperation, params: Record<string, unknown>, uri?: string): Promise<boolean> {
  const account = useAppStore.getState().user?.authId;
  if (!account || inFlight.has(account)) return false;
  inFlight.add(account);
  try {
    await writeTask(account, operation, params, uri);
    return account === useAppStore.getState().user?.authId;
  } catch {
    return false;
  } finally {
    if (account === useAppStore.getState().user?.authId) await refreshTasks();
    inFlight.delete(account);
  }
}

let revision = 0;
export async function refreshRecruitment() {
  const start = useAppStore.getState();
  const account = start.user?.authId;
  if (!account) return;
  const request = ++revision;
  try {
    const [jobs, rows] = await loadRecruitment(account);
    const state = useAppStore.getState();
    if (state.user?.authId !== account || request !== revision) return;
    if (start.catalog.listings !== state.catalog.listings || start.submissions !== state.submissions) {
      void refreshRecruitment();
      return;
    }
    const previous = new Map(state.submissions.map(item => [item.id, item]));
    const submissions = rows.map(row => submission(row, previous.get(row.id)));
    const reminders = new Set(submissions.map(item => item.reminderId));
    for (const item of previous.values()) {
      if (item.reminderId && !reminders.has(item.reminderId)) void cancelInterview(item.reminderId).catch(() => undefined);
    }
    useAppStore.setState({
      recruitmentSync: 'ready', submissions,
      appliedJobIds: submissions.filter(item => item.owner === account).map(item => item.jobId),
      catalog: { ...state.catalog, listings: jobs.map(row => listing(row, account, state.walletOwner)),
        hidden: jobs.filter(row => !row.active).map(row => row.id) },
    });
  } catch {
    if (request === revision && useAppStore.getState().user?.authId === account) {
      useAppStore.setState({ recruitmentSync: 'failed' });
    }
  }
}

bindNotificationAccount(() => useAppStore.getState().user);

/** True once the persisted store finished rehydrating from AsyncStorage. */
export function useStoreHydrated(): boolean {
  return useSyncExternalStore(
    useAppStore.persist.onFinishHydration,
    useAppStore.persist.hasHydrated,
    () => false,
  );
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
