import type { AppUser, Job, UserRole } from '../types/index';

export const stageLabels = {
  submitted: 'Terkirim',
  viewed: 'Dilihat',
  rejected: 'Tidak lolos',
  withdrawn: 'Ditarik',
} as const;
export type Stage = keyof typeof stageLabels;
export interface StageEvent { stage: Stage; at: number }
export type RecruitmentAction = { type: 'viewed' | 'rejected' | 'withdrawn' };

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
}

export function timeline(item: Submission): StageEvent[] {
  return [{ stage: 'submitted', at: item.submittedAt }, ...(item.events ?? [])];
}

export function stageOf(item: Submission): Stage {
  return item.events?.at(-1)?.stage ?? 'submitted';
}

export function isClosed(item: Submission) {
  return ['rejected', 'withdrawn'].includes(stageOf(item));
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
  if (action.type === 'withdrawn' ? role !== 'job_seeker' : role !== 'employer') return item;
  if (action.type === 'viewed' && current !== 'submitted') return item;
  return { ...item, events: [...(item.events ?? []), { stage: action.type, at: now }] };
}

export function applicationError(user: AppUser | null, job: Job, duplicate: boolean, now = Date.now()) {
  if (!user || user.role !== 'job_seeker' || !user.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email.trim())) {
    return 'Lengkapi nama dan email di Profil.';
  }
  if (duplicate) return 'Lowongan ini sudah dilamar.';
  if (now > new Date(job.deadline + 'T23:59:59.999').getTime()) return 'Batas waktu lamaran sudah lewat.';
}
