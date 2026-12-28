import { availabilityLabels, type AppUser, type PortfolioItem } from '../types/index';
import { expired } from './certificates';
import { readSkills } from './skills';
import { profileHistory } from './profileHistory';

export interface ProfileEntry {
  title: string;
  detail: string;
  period?: string;
}

export function professionalProfile(user: AppUser, skills: string[], portfolios: PortfolioItem[]) {
  const experience = profileHistory(user, 'experience');
  const sections: { title: string; entries: ProfileEntry[] }[] = [
    { title: 'Pengalaman kerja', entries: experience },
    { title: 'Pendidikan', entries: profileHistory(user, 'education') },
    {
      title: 'Sertifikat & lisensi',
      entries: (user.certificates ?? []).map(item => ({
        title: item.name, detail: item.issuer,
        period: item.issued + (item.expires ? ' – ' + item.expires : '')
          + (expired(item.expires) ? ' · Kedaluwarsa' : ''),
      })),
    },
    { title: 'Portofolio', entries: portfolios.map(({ title, description }) => ({ title, detail: description })) },
  ];
  return {
    name: user.name.trim() || 'Pengguna',
    status: user.availability ? availabilityLabels[user.availability] : undefined,
    headline: experience.find(item => item.active)?.title || user.jobPreferences?.categories.join(' · '),
    skills: readSkills(skills, user.skillRatings).map(item => item.name + (item.level ? ' · ' + item.level : '')),
    sections: sections.filter(section => section.entries.length),
  };
}
