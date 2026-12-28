import type { AppUser, Job, UserRole } from '../types/index';

export const stageLabels = {
  submitted: 'Terkirim',
  viewed: 'Dilihat',
  rejected: 'Tidak lolos',
  withdrawn: 'Ditarik',
  invited: 'Undangan',
  confirmed: 'Dikonfirmasi',
  reschedule: 'Minta jadwal baru',
  declined: 'Undangan ditolak',
  offered: 'Penawaran',
  hired: 'Diterima',
  refused: 'Tawaran ditolak',
} as const;
export type Stage = keyof typeof stageLabels;
export interface StageEvent { stage: Stage; at: number }
export interface Interview { at: number; venue: string }
export interface JobOffer {
  salary: number;
  startDate: string;
  terms: string;
}
export type RecruitmentAction =
  | { type: 'offered'; offer: JobOffer }
  | { type: 'hired' | 'refused' }
  | { type: 'viewed' | 'rejected' | 'withdrawn' | 'confirmed' | 'reschedule' | 'declined' }
  | { type: 'invited'; interview: Interview };

export function parseSchedule(date: string, time: string) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return NaN;
  const [day, month, year] = date.split('/').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  const value = new Date(year, month - 1, day, hour, minute);
  return value.getFullYear() === year && value.getMonth() === month - 1 && value.getDate() === day
    && value.getHours() === hour && value.getMinutes() === minute ? value.getTime() : NaN;
}

export function letterTemplate(job: Job, name: string, skills: string[]) {
  const expertise = skills.length ? ' Keahlian saya meliputi ' + skills.slice(0, 4).join(', ') + '.' : '';
  return 'Yth. Tim Rekrutmen ' + job.company + ',\n\nSaya ingin melamar posisi ' + job.title + '.' + expertise
    + ' Saya siap mendiskusikan bagaimana saya dapat berkontribusi dalam tim Anda.\n\nTerima kasih atas pertimbangannya.\n\nSalam,\n' + name;
}

export function updateLetter(drafts: Record<string, string> = {}, jobId: string, text: string) {
  const next = { ...drafts };
  if (text.trim()) next[jobId] = text.trim();
  else delete next[jobId];
  return next;
}

export interface Submission {
  offer?: JobOffer;
  reminderId?: string;
  interview?: Interview;
  events?: StageEvent[];
  id: string;
  owner: string;
  jobId: string;
  title: string;
  company: string;
  name: string;
  email: string;
  skills: string[];
  letter: string;
  submittedAt: number;
  attachment?: string;
  cvPath?: string;
}

export function timeline(item: Submission): StageEvent[] {
  return [{ stage: 'submitted', at: item.submittedAt }, ...(item.events ?? [])];
}

export function stageOf(item: Submission): Stage {
  return item.events?.at(-1)?.stage ?? 'submitted';
}

export function isClosed(item: Submission) {
  return ['rejected', 'withdrawn', 'declined', 'hired', 'refused'].includes(stageOf(item));
}

export function offerError(offer: JobOffer, now: number) {
  if (!Number.isSafeInteger(offer.salary) || offer.salary < 1 || offer.salary > 999999999999) {
    return 'Masukkan gaji bulanan dalam rupiah, maksimal 12 digit.';
  }
  if (!(parseSchedule(offer.startDate, '23:59') + 60000 > now)) {
    return 'Gunakan tanggal mulai yang valid, hari ini atau setelahnya.';
  }
}

export function upcomingInterviews(items: Submission[], now: number) {
  return items.filter(x => x.interview && x.interview.at > now && ['invited', 'confirmed'].includes(stageOf(x)))
    .sort((a, b) => a.interview!.at - b.interview!.at);
}

export function reminderTime(item: Submission, now: number) {
  if (!item.interview || stageOf(item) !== 'confirmed') return undefined;
  const time = item.interview.at - 30 * 60000;
  return time > now ? time : undefined;
}

export function historyFor(records: Submission[], owner: string | undefined, query = '') {
  const term = query.trim().toLowerCase();
  return records.filter(item => owner && item.owner === owner
    && [item.title, item.company].some(value => value.toLowerCase().includes(term)))
    .sort((a, b) => b.submittedAt - a.submittedAt);
}

export function advance(item: Submission, action: RecruitmentAction, role: UserRole, now: number): Submission {
  const current = stageOf(item);
  if (isClosed(item)) return item;
  const next = { ...item, reminderId: undefined, events: [...(item.events ?? []), { stage: action.type, at: now }] };
  if (current === 'offered') {
    if (role !== 'job_seeker' || !item.offer) return item;
    return action.type === 'hired' || action.type === 'refused' ? next : item;
  }
  if (role === 'job_seeker') {
    if (action.type === 'withdrawn') return next;
    if (!item.interview) return item;
    if (action.type === 'reschedule' && (current === 'invited' || current === 'confirmed')) return next;
    if (current !== 'invited') return item;
    if (action.type === 'declined') return next;
    if (action.type === 'confirmed' && item.interview.at > now) return next;
    return item;
  }
  if (role !== 'employer') return item;
  if (action.type === 'offered' && (current === 'viewed' || current === 'confirmed') && !offerError(action.offer, now)) {
    return { ...next, offer: { ...action.offer, terms: action.offer.terms.trim() } };
  }
  if (action.type === 'rejected' || (action.type === 'viewed' && current === 'submitted')) return next;
  if (action.type === 'invited' && ['viewed', 'reschedule', 'invited', 'confirmed'].includes(current)) {
    const { at, venue } = action.interview;
    if (Number.isFinite(at) && at > now && venue.trim()) return { ...next, interview: { at, venue: venue.trim() } };
  }
  return item;
}

export function applicationError(user: AppUser | null, job: Job, duplicate: boolean, now = Date.now()) {
  if (!user || user.role !== 'job_seeker' || !user.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email.trim())) {
    return 'Lengkapi nama dan email di Profil.';
  }
  if (duplicate) return 'Lowongan ini sudah dilamar.';
  if (now > new Date(job.deadline + 'T23:59:59.999').getTime()) return 'Batas waktu lamaran sudah lewat.';
}
