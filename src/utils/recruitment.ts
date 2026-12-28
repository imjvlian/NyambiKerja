import type { AppUser, Job } from '../types/index';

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
