import type { AppUser } from '@/types';

export const profileLabels = {
  name: 'Nama lengkap',
  email: 'Email',
  phone: 'Nomor HP',
  photo: 'Foto profil',
  skills: 'Keahlian',
  education: 'Pendidikan',
  experience: 'Pengalaman kerja',
};

export type ProfileField = keyof typeof profileLabels;

export function profileCompletion(user: AppUser | null, skills: string[]) {
  const filled: Record<ProfileField, boolean> = {
    name: !!user?.name.trim(),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user?.email.trim() ?? ''),
    phone: /^\+?\d{8,15}$/.test(user?.phone?.replace(/[\s()-]/g, '') ?? ''),
    photo: !!user?.photo?.trim(),
    skills: skills.some((skill) => !!skill.trim()),
    education: !!user?.education?.some((entry) => entry.sekolah.trim()),
    experience: !!user?.noExperience || !!user?.experience?.some(
      (entry) => entry.jabatan.trim() && entry.perusahaan.trim() && /^\d{4}$/.test(entry.tahun.trim()),
    ),
  };
  const fields = (Object.keys(profileLabels) as ProfileField[]).map((key) => ({
    key, label: profileLabels[key], complete: filled[key],
  }));
  const completed = fields.filter((field) => field.complete).length;
  return { fields, completed, percent: Math.round(100 * completed / fields.length) };
}
