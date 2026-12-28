import type { Education, Experience, Job, JobType, WorkMode } from '@/types';
import { jobDistanceKm } from './location';

export interface SalaryRange {
  unit: Job['salaryType'];
  min?: number;
  max?: number;
}

export const salaryUnits = { bulan: 'bulan', jam: 'jam', task: 'tugas' };

export interface JobFilters {
  salary?: SalaryRange;
  types: JobType[];
  education: Education[];
  experience: Experience[];
  modes: WorkMode[];
  radiusKm?: number;
  postedDays?: number;
}

export const emptyFilters: JobFilters = { types: [], education: [], experience: [], modes: [] };
export type JobSort = 'recommended' | 'newest' | 'nearest' | 'salary' | 'match';

interface SearchContext {
  location?: string;
  skills?: string[];
  sort?: JobSort;
  now?: number;
}

export function matchPercent(job: Job, skills: string[]): number {
  if (!skills.length || !job.requirements.length) return 0;
  const normalized = skills.map((skill) => skill.trim().toLowerCase()).filter(Boolean);
  const matched = job.requirements.filter((requirement) => {
    const text = requirement.trim().toLowerCase();
    const primary = text.split('/')[0].trim();
    return normalized.some((skill) => text.includes(skill) || (primary && skill.includes(primary)));
  });
  return Math.round(100 * matched.length / job.requirements.length);
}

export function searchJobs(
  jobs: Job[], query: string, category: string, filters = emptyFilters,
  { location = '', skills = [], sort = 'recommended', now = Date.now() }: SearchContext = {},
) {
  const { salary, types, education, experience, modes = [], radiusKm, postedDays } = filters;
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const distance = (job: Job) => job.workMode === 'Remote' ? Infinity : jobDistanceKm(job.location, location);
  const results = jobs.filter((job) => {
    if (modes.length && !modes.includes(job.workMode)) return false;
    if (radiusKm != null && distance(job) > radiusKm) return false;
    if (postedDays != null) {
      const age = now - Date.parse(job.publishedAt);
      if (!Number.isFinite(age) || age < 0 || age > postedDays * 86_400_000) return false;
    }
    if (experience.length && !experience.includes(job.experience)) return false;
    if (education.length && !education.includes(job.minimumEducation)) return false;
    if (types.length && !types.includes(job.jobType)) return false;
    if (category !== 'Semua' && job.category !== category) return false;
    if (salary && (job.salaryType !== salary.unit ||
      job.salary < (salary.min ?? 0) || job.salary > (salary.max ?? Infinity))) return false;
    if (!terms.length) return true;
    const text = [job.title, job.company, job.category, job.location, job.workMode, ...job.requirements]
      .join(' ')
      .toLowerCase();
    return terms.every((term) => text.includes(term));
  });

  // Ties retain the incoming recommendation order, including boosted listings.
  switch (sort) {
    case 'newest': return results.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
    case 'nearest': return results.sort((a, b) => distance(a) - distance(b) || 0);
    case 'salary': return results.sort((a, b) => b.salary - a.salary);
    case 'match': return results.sort((a, b) => matchPercent(b, skills) - matchPercent(a, skills));
    default: return results;
  }
}
