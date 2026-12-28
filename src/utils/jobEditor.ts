import { EDUCATION_LEVELS, EXPERIENCE_LEVELS, WORK_MODES, type Job } from '../types/index.ts';
import { parseWalletAmount } from './walletInput.ts';

export const jobCategories = ['Teknologi', 'Desain', 'Tulisan', 'Administrasi', 'Pemasaran',
  'Logistik', 'Kuliner', 'Produksi', 'Riset', 'Lainnya'];
export const jobTypes = ['full_time', 'part_time', 'freelance', 'contract'] as const;
export const payUnits = ['bulan', 'jam', 'task'] as const;

export type JobDraft = Omit<Job, 'id' | 'publishedAt' | 'companyRating' | 'companyRatingCount'
  | 'salary' | 'requirements' | 'benefits'> & { salary: string; requirements: string; benefits: string };

export function jobDraft(company: string, job?: Job): JobDraft {
  return {
    title: job?.title ?? '', company: job?.company ?? company, location: job?.location ?? '',
    salary: job ? String(job.salary) : '', salaryType: job?.salaryType ?? 'bulan',
    jobType: job?.jobType ?? 'full_time', category: job?.category ?? jobCategories[0],
    workMode: job?.workMode ?? 'Onsite', minimumEducation: job?.minimumEducation ?? 'Tanpa syarat',
    experience: job?.experience ?? 'Tanpa pengalaman', description: job?.description ?? '',
    requirements: job?.requirements.join('\n') ?? '', benefits: job?.benefits.join('\n') ?? '',
    deadline: job?.deadline ?? '',
  };
}

function lines(value: string) {
  return [...new Set(value.split('\n').map(line => line.trim()).filter(Boolean))];
}

export function prepareJob(form: JobDraft, previous?: Job, now = new Date()): { error: string } | { job: Job } {
  const title = form.title.trim(), company = form.company.trim(), location = form.location.trim();
  const deadline = form.deadline.trim(), description = form.description.trim();
  if (!title || !company || !location) return { error: 'Lengkapi judul, nama perusahaan dan lokasi.' };
  if (!jobCategories.includes(form.category) || !WORK_MODES.includes(form.workMode)
    || !EDUCATION_LEVELS.includes(form.minimumEducation) || !EXPERIENCE_LEVELS.includes(form.experience)
    || !jobTypes.includes(form.jobType) || !payUnits.includes(form.salaryType)) {
    return { error: 'Periksa kembali pilihan kategori dan ketentuan pekerjaan.' };
  }
  const salary = parseWalletAmount(form.salary);
  if (!salary) return { error: 'Masukkan gaji positif dalam rupiah utuh, misalnya 5000000.' };
  const end = new Date(deadline + 'T00:00:00');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline) || !Number.isFinite(end.getTime())
    || end.getDate() !== Number(deadline.slice(-2))) return { error: 'Gunakan tanggal yang valid dengan format YYYY-MM-DD.' };
  if (end < new Date(now.getFullYear(), now.getMonth(), now.getDate())) return { error: 'Batas lamaran tidak boleh sebelum hari ini.' };
  if (!description) return { error: 'Jelaskan pekerjaan yang akan dilakukan.' };
  return { job: {
    id: previous?.id ?? '', publishedAt: previous?.publishedAt ?? now.toISOString(),
    title, company, location, salary, deadline, description, category: form.category,
    jobType: form.jobType, workMode: form.workMode, salaryType: form.salaryType,
    minimumEducation: form.minimumEducation, experience: form.experience,
    requirements: lines(form.requirements), benefits: lines(form.benefits),
  } };
}

export const statusFilters = ['Semua', 'Aktif', 'Nonaktif', 'Kedaluwarsa'] as const;
export function jobStatus(job: { active: boolean; expired: boolean }) {
  return job.expired ? 'Kedaluwarsa' : job.active ? 'Aktif' : 'Nonaktif';
}
