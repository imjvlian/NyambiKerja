import type { Href } from 'expo-router';
import type { AppUser } from '../types/index';

export const categoryLabels = {
  chat: 'Pesan',
  projects: 'Proyek freelance',
  applications: 'Lamaran dan rekrutmen',
  jobs: 'Pencarian tersimpan',
  tasks: 'Tugas',
  wallet: 'Dompet',
  moderation: 'Laporan moderasi',
  withdrawals: 'Pengajuan penarikan',
  other: 'Aktivitas lainnya',
};

export type Category = keyof typeof categoryLabels;
export type NotificationPreferences = Record<'instant' | Category, boolean>;
export const defaultPreferences: NotificationPreferences = {
  instant: true, chat: true, projects: true, applications: true, jobs: true, tasks: true, wallet: true, other: true,
  moderation: true, withdrawals: true,
};

// Preserve opt-outs from before tasks and wallet had independent switches.
export function resolvePreferences(saved?: Partial<NotificationPreferences>): NotificationPreferences {
  if (!saved) return defaultPreferences;
  return { ...defaultPreferences, ...saved,
    tasks: saved.tasks ?? saved.other ?? true, wallet: saved.wallet ?? saved.other ?? true,
    moderation: saved.moderation ?? saved.other ?? true, withdrawals: saved.withdrawals ?? saved.other ?? true };
}

export function notificationOwner(user: AppUser | null) {
  const email = user?.authId ?? user?.email.trim().toLowerCase();
  return user && email ? user.role + '/' + email : '';
}

export function categoryFor(type: unknown): Category {
  if (typeof type !== 'string') return 'other';
  if (type === 'admin_report') return 'moderation';
  if (type === 'admin_withdrawal') return 'withdrawals';
  if (/^(chat|message)/.test(type)) return 'chat';
  if (type.startsWith('project')) return 'projects';
  if (type.startsWith('wallet_')) return 'wallet';
  if (type.startsWith('gig_')) return 'tasks';
  if (type === 'job_applied' || type.startsWith('application')) return 'applications';
  return type === 'saved-search-match' ? 'jobs' : 'other';
}

export function allowsInstant(preferences: NotificationPreferences, type: unknown) {
  return preferences.instant && preferences[categoryFor(type)];
}

export function pushTopics(role: AppUser['role'], preferences: NotificationPreferences) {
  if (!preferences.instant) return [];
  const topics: Category[] = role === 'admin' ? ['moderation'] : ['chat', 'applications'];
  return topics.filter(topic => preferences[topic]);
}

// Only navigate to known screens for the signed-in role. Never follow a URL from a payload.
export function notificationRoute(role: AppUser['role'], type: unknown): Href | undefined {
  if (role === 'admin') {
    if (type === 'admin_report') return '/(admin)/moderation';
    if (type === 'admin_withdrawal') return '/(admin)/withdrawals';
    if (type === 'dev-announcement') return '/(admin)/settings';
    return;
  }
  const employer = role === 'employer';
  switch (type) {
    case 'chat_message': return employer ? '/(employer)/chat' : '/(jobseeker)/chat';
    case 'project_updated': return '/projects';
    case 'interview_reminder':
    case 'job_applied': return employer ? undefined : '/(jobseeker)/applications';
    case 'application_status_updated': return employer ? '/(employer)/applicants' : '/(jobseeker)/applications';
    case 'saved-search-match': return employer ? undefined : '/(jobseeker)/notifications';
    case 'gig_proof_submitted':
    case 'gig_updated':
    case 'gig_approved':
    case 'gig_rejected': return employer ? '/(employer)/proofs' : '/(jobseeker)/gigs';
    case 'wallet_top_up':
    case 'wallet_updated':
    case 'wallet_withdraw': return employer ? '/(employer)/wallet' : '/(jobseeker)/wallet';
    case 'portfolio_added': return employer ? undefined : '/(jobseeker)/portfolio';
  }
}
