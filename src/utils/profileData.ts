import type { AppUser, PortfolioItem, Resume } from '../types/index';
import type { Company } from './company';
import { companyError } from './company.ts';
import { resumeLimit } from './resume.ts';

export type ProfileFields = Pick<AppUser, 'name' | 'phone' | 'photo' | 'noExperience' | 'experience' |
  'education' | 'skillRatings' | 'certificates' | 'availability' | 'jobPreferences' | 'resume'> & {
  location?: string; company?: Company; portfolios?: PortfolioItem[];
};
export type ProfilePatch = Partial<ProfileFields>;

export function serializePatch(fields: ProfilePatch) {
  const allowed = ['name','phone','photo','noExperience','experience','education','skillRatings','certificates',
    'availability','jobPreferences','resume','location','company','portfolios'];
  return Object.fromEntries(Object.entries(fields).filter(([key]) => allowed.includes(key))
    .map(([key, value]) => [key, value ?? (key === 'phone' ? '' : null)]));
}

export function cloudImageId(url?: string) {
  return url?.match(/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/v\d+\/nyambi\/(avatar|logo|portfolio)\/([\da-f-]{36})\.\w+$/)?.[2];
}

export function documentPath(id: string, kind: 'cv' | 'portfolio', timestamp: number) {
  if (!/^[a-z0-9-]+$/i.test(id) || !Number.isSafeInteger(timestamp) || timestamp <= 0) throw Error('Invalid document');
  return id + '/' + kind + '-' + timestamp + '.pdf';
}

function validResume(resume?: Resume) {
  return resume && typeof resume.name === 'string' && Number.isSafeInteger(resume.savedAt) && resume.savedAt > 0 &&
    Number.isInteger(resume.size) && resume.size > 0 && resume.size <= resumeLimit;
}

export function readDetails(user: AppUser, fields: ProfilePatch = {}) {
  const { company, jobPreferences, resume, availability, skillRatings } = fields;
  const preferences = jobPreferences && [jobPreferences.categories, jobPreferences.types, jobPreferences.modes]
    .every(list => Array.isArray(list) && list.every(value => typeof value === 'string')) ? jobPreferences : undefined;
  const skills = (Array.isArray(skillRatings) ? skillRatings : []).filter(item => typeof item?.name === 'string');
  const profile: AppUser = {
    ...user,
    phone: (fields.phone ?? user.phone) || undefined, photo: fields.photo?.startsWith('https://res.cloudinary.com/') ? fields.photo : undefined,
    experience: fields.experience?.filter(item => [item?.jabatan, item?.perusahaan, item?.tahun].every(value => typeof value === 'string')),
    education: fields.education?.filter(item => [item?.sekolah, item?.jurusan, item?.lulus].every(value => typeof value === 'string')),
    noExperience: fields.noExperience,
    skillRatings: skills, certificates: fields.certificates,
    availability, jobPreferences: preferences, resume: validResume(resume) ? resume : undefined,
  };
  const validCompany = company && [company.name, company.city, company.industry, company.description, company.website]
    .every(value => typeof value === 'string') && !companyError(company);
  return {
    profile, skills: skills.map(item => item.name), location: fields.location,
    company: user.role === 'employer' && validCompany ? company : undefined,
    portfolios: fields.portfolios?.filter(item => [item?.id, item?.title, item?.description, item?.url, item?.createdAt]
      .every(value => typeof value === 'string') && (item.mediaKind !== 'image' || cloudImageId(item.url))) ?? [],
  };
}
