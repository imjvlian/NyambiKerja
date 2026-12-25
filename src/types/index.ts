export type UserRole = 'job_seeker' | 'employer' | 'admin';

export interface AppUser {
  name: string;
  email: string;
  role: UserRole;
}

export type JobType = 'full_time' | 'part_time' | 'freelance' | 'contract';

export interface Job {
  id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  salary: number;
  salaryType: 'bulan' | 'jam' | 'task';
  jobType: JobType;
  category: string;
  requirements: string[];
  benefits: string[];
  deadline: string;
}

export type GigPlatform = 'instagram' | 'google_maps' | 'tiktok' | 'youtube' | 'other';

export interface Gig {
  id: string;
  title: string;
  description: string;
  platform: GigPlatform;
  reward: number;
  quota: number;
  remainingQuota: number;
  proofRequired: string;
  steps: string[];
}

export interface AdTask {
  id: string;
  title: string;
  format: 'Video' | 'Banner' | 'Layar penuh';
  points: number;
}

export type ApplicationStatus = 'submitted' | 'viewed' | 'interview' | 'accepted' | 'rejected';

export interface WalletTransaction {
  id: string;
  amount: number;
  description: string;
  date: string;
  kind: 'credit' | 'debit';
}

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

export interface Conversation {
  id: string;
  company: string;
  jobTitle: string;
  initials: string;
  unread: boolean;
  messages: ChatMessage[];
}
