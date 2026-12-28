import type { AppUser } from '../types/index';

export function validPeriod(start: string, end: string) {
  const years = [start.trim(), end.trim()].filter(Boolean);
  return years.every(year => /^\d{4}$/.test(year) && +year >= 1900 && +year <= new Date().getFullYear())
    && (years.length < 2 || years[0] <= years[1]);
}

function entry(title: string, detail: string, start = '', end = '', active = false) {
  const from = start.trim();
  const to = active ? 'Sekarang' : end.trim();
  const period = from && to && from !== to ? from + ' – ' + to : to || from;
  return {
    title: title.trim(), detail: detail.trim(), period, active,
    year: Number(active ? from : to || from) || 0,
    start: Number(from) || 0,
  };
}

export function profileHistory(user: Pick<AppUser, 'experience' | 'education'> | null, field: 'experience' | 'education') {
  const entries = field === 'experience'
    ? user?.experience?.map(x => entry(x.jabatan, x.perusahaan, x.tahun, x.selesai, x.aktif))
    : user?.education?.map(x => entry(x.sekolah, x.jurusan, x.mulai, x.lulus, x.aktif));
  return (entries ?? []).sort((a, b) =>
    Number(b.active) - Number(a.active) || b.year - a.year || b.start - a.start);
}
