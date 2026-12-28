import type { AppUser, Job } from '../types/index';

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

export function applicationError(user: AppUser | null, job: Job, duplicate: boolean, now = Date.now()) {
  if (!user || user.role !== 'job_seeker' || !user.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email.trim())) {
    return 'Lengkapi nama dan email di Profil.';
  }
  if (duplicate) return 'Lowongan ini sudah dilamar.';
  if (now > new Date(job.deadline + 'T23:59:59.999').getTime()) return 'Batas waktu lamaran sudah lewat.';
}
