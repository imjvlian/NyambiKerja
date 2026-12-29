import type { Skill } from '../utils/skills';

export type UserRole = 'job_seeker' | 'employer' | 'admin';

export const availabilityLabels = {
  ready: 'Siap bekerja',
  open: 'Terbuka untuk tawaran',
  unavailable: 'Tidak tersedia',
} as const;
export type Availability = keyof typeof availabilityLabels;

export interface Resume {
  name: string;
  size: number;
  savedAt: number;
}

export interface Certificate {
  id: string;
  name: string;
  issuer: string;
  issued: string;
  expires: string;
  credentialId: string;
  url: string;
}

export interface AppUser {
  authId?: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  photo?: string;
  noExperience?: boolean;
  certificates?: Certificate[];
  resume?: Resume;
  skillRatings?: Skill[];
  jobPreferences?: JobPreferences;
  availability?: Availability;
  letterDrafts?: Record<string, string>;
  experience?: { jabatan: string; perusahaan: string; tahun: string; selesai?: string; aktif?: boolean }[];
  education?: { sekolah: string; jurusan: string; lulus: string; mulai?: string; aktif?: boolean }[];
}

export type JobType = 'full_time' | 'part_time' | 'freelance' | 'contract';
export const EDUCATION_LEVELS = ['Tanpa syarat', 'SMP', 'SMA/SMK', 'D3', 'S1', 'S2'] as const;
export type Education = typeof EDUCATION_LEVELS[number];
export const EXPERIENCE_LEVELS = ['Tanpa pengalaman', '< 1 tahun', '1–2 tahun', '3–5 tahun', '> 5 tahun'] as const;
export type Experience = typeof EXPERIENCE_LEVELS[number];
export const WORK_MODES = ['Onsite', 'Hybrid', 'Remote'] as const;
export type WorkMode = typeof WORK_MODES[number];

export interface JobPreferences {
  categories: string[];
  types: JobType[];
  modes: WorkMode[];
  minMonthly?: number;
  maxMonthly?: number;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  companyRating?: number;
  companyRatingCount?: number;
  description: string;
  location: string;
  workMode: WorkMode;
  publishedAt: string;
  salary: number;
  salaryType: 'bulan' | 'jam' | 'task';
  jobType: JobType;
  minimumEducation: Education;
  experience: Experience;
  category: string;
  requirements: string[];
  benefits: string[];
  deadline: string;
}

export type GigPlatform = 'instagram' | 'google_maps' | 'tiktok' | 'youtube' | 'other';

export interface Gig {
  id: string;
  title: string;
  employerName?: string;
  employerRating?: number;
  employerRatingCount?: number;
  description: string;
  platform: GigPlatform;
  reward: number;
  quota: number;
  remainingQuota: number;
  proofRequired: string;
  steps: string[];
  timeLimitMinutes?: number;
}

export interface GigClaim {
  status: 'claimed' | 'submitted' | 'verified' | 'rejected' | 'expired';
  startedAt: number;
  deadlineAt: number;
  reward: number;
  title: string;
  proofUrl?: string;
  proofId?: string;
}

export interface AdTask {
  id: string;
  title: string;
  format: 'Video' | 'Banner' | 'Layar penuh';
  points: number;
}

export type ApplicationStatus = 'submitted' | 'viewed' | 'interview' | 'accepted' | 'rejected';

export interface WalletTransaction {
  refund?: boolean;
  paymentRef?: string;
  id: string;
  amount: number;
  description: string;
  date: string;
  kind: 'credit' | 'debit';
  createdAt?: number;
  status?: 'pending' | 'approved' | 'rejected';
  balanceAfter?: number;
  method?: string;
  target?: string;
  reviewedAt?: number;
  reason?: string;
}

export type BoostReach = 'national' | 'nearby' | 'city';

export const BOOST_REACH_LABELS: Record<BoostReach, string> = {
  national: 'Nasional',
  nearby: 'Terdekat (50 km)',
  city: 'Kota Lowongan',
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  submitted: 'Terkirim',
  viewed: 'Dilihat',
  interview: 'Wawancara',
  accepted: 'Diterima',
  rejected: 'Ditolak',
};

export interface ChatMessage {
  id: string;
  from: 'me' | 'them';
  text: string;
  time: string;
}

export interface AppRating {
  id: string;
  targetKind: 'worker' | 'employer';
  targetKey: string;
  stars: number;
  comment: string;
  date: string;
}

export type ReportStatus = 'pending' | 'removed' | 'dismissed';

export interface ContentReport {
  id: string;
  targetKind: 'job' | 'gig';
  targetId: string;
  targetTitle: string;
  reason: string;
  description: string;
  date: string;
  status: ReportStatus;
}

export interface Conversation {
  id: string;
  company: string;
  jobTitle: string;
  initials: string;
  unread: boolean;
  messages: ChatMessage[];
}

export type PortfolioMediaKind = 'image' | 'file' | 'link';

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  mediaKind: PortfolioMediaKind;
  url: string;
  createdAt: string;
}

export interface FreelancerService {
  title: string;
  desc: string;
  price: string;
}

export interface Freelancer extends AppUser {
  id: string;
  skills: string[];
  ratingAvg: number;
  ratingCount: number;
  location: string;
  bio: string;
  portfolios: PortfolioItem[];
  services: FreelancerService[];
}
