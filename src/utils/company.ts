export interface Company {
  name: string;
  city: string;
  industry: string;
  description: string;
  website: string;
}

export function normalizeCompany(value: Company): Company {
  const line = (text: string) => text.trim().replace(/\s+/g, ' ');
  return {
    name: line(value.name),
    city: line(value.city),
    industry: line(value.industry),
    description: value.description.trim(),
    website: value.website.trim(),
  };
}

function requiredFields(value: Company) {
  const { name, city, industry, description } = normalizeCompany(value);
  return [
    name.length < 2 || name.length > 100 ? 'Nama perusahaan harus terdiri dari 2–100 karakter.' : '',
    city.length < 2 || city.length > 80 ? 'Isi kota atau kabupaten dengan 2–80 karakter.' : '',
    industry.length < 2 || industry.length > 80 ? 'Isi bidang usaha dengan 2–80 karakter.' : '',
    description.length < 20 || description.length > 600 ? 'Deskripsi harus terdiri dari 20–600 karakter.' : '',
  ];
}

export function companyCompletion(value: Company) {
  const fields = requiredFields(value);
  return Math.round(100 * fields.filter(message => !message).length / fields.length);
}

export function companyError(value: Company) {
  const error = requiredFields(value).find(Boolean);
  if (error) return error;
  const website = value.website.trim();
  if (!website) return '';
  const message = 'Gunakan alamat situs HTTPS, misalnya https://contoh.id.';
  if (website.length > 250 || !/^https:\/\/[^/]/i.test(website) || /[\s\\]/.test(website)) return message;
  try {
    const url = new URL(website);
    if (url.username || url.password || !url.hostname.includes('.') || url.hostname.split('.').some(part => !part)) return message;
    return '';
  } catch {
    return message;
  }
}

export function companyStats(
  jobs: { id: string; active: boolean; expired: boolean; sample: boolean }[],
  gigs: { active: boolean; remainingQuota: number }[],
  submissions: { jobId: string }[],
) {
  const own = jobs.filter(job => !job.sample);
  const ids = new Set(own.map(job => job.id));
  return {
    activeJobs: own.filter(job => job.active && !job.expired).length,
    activeGigs: gigs.filter(gig => gig.active && gig.remainingQuota > 0).length,
    applications: submissions.filter(item => ids.has(item.jobId)).length,
  };
}
