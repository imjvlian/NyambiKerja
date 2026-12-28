import type { Job, JobPreferences } from '../types/index';

export const emptyPreferences: JobPreferences = { categories: [], types: [], modes: [] };

export function salaryInput(text: string) {
  const digits = text.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function parsePreferences(
  choices: Pick<JobPreferences, 'categories' | 'types' | 'modes'>,
  min: string,
  max: string,
): { value?: JobPreferences; error?: string } {
  const amount = (s: string) => s ? Number(s.replace(/\./g, '')) : undefined;
  const minMonthly = amount(min);
  const maxMonthly = amount(max);
  if ([minMonthly, maxMonthly].some(n => n !== undefined && (!Number.isSafeInteger(n) || n < 1 || n > 999999999999))) {
    return { error: 'Masukkan nominal positif hingga 12 digit.' };
  }
  if (minMonthly && maxMonthly && minMonthly > maxMonthly) {
    return { error: 'Gaji minimum tidak boleh melebihi maksimum.' };
  }
  const { categories, types, modes } = choices;
  if (!categories.length && !types.length && !modes.length && !minMonthly && !maxMonthly) return {};
  return { value: { categories, types, modes, minMonthly, maxMonthly } };
}

export function preferenceScore(job: Job, prefs: JobPreferences) {
  const { categories, types, modes, minMonthly, maxMonthly } = prefs;
  const salaryMatches = job.salaryType === 'bulan' && !!(minMonthly || maxMonthly)
    && (minMonthly === undefined || job.salary >= minMonthly)
    && (maxMonthly === undefined || job.salary <= maxMonthly);
  return Number(categories.includes(job.category)) + Number(types.includes(job.jobType))
    + Number(modes.includes(job.workMode)) + Number(salaryMatches);
}

// Stable sorting retains the original local, skill and boost ordering for ties.
export function prioritizePreferences<T extends { job: Job }>(items: T[], prefs?: JobPreferences) {
  if (!prefs) return items;
  return items.map(item => ({ item, score: preferenceScore(item.job, prefs) }))
    .sort((a, b) => b.score - a.score).map(entry => entry.item);
}
