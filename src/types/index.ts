export type UserRole = 'job_seeker' | 'employer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  address?: string;
  companyName?: string;
  companyDescription?: string;
}

export interface Job {
  id: string;
  employerId: string;
  title: string;
  company: string;
  description: string;
  location: string;
  salary: string;
  salaryType: 'per_month' | 'per_hour' | 'per_task';
  jobType: 'full_time' | 'part_time' | 'freelance' | 'contract';
  category: string;
  requirements: string[];
  benefits: string[];
  deadline: string;
  isActive: boolean;
  createdAt: string;
  image?: string;
}

export interface Gig {
  id: string;
  employerId: string;
  title: string;
  description: string;
  category: 'social_media' | 'review' | 'survey' | 'mystery_shopper' | 'other';
  platform: 'instagram' | 'google_maps' | 'tiktok' | 'youtube' | 'other';
  reward: number;
  rewardType: 'per_task' | 'per_hour';
  location?: string;
  quota: number;
  remainingQuota: number;
  isActive: boolean;
  createdAt: string;
  proofRequired: string; // e.g. "screenshot", "link"
}

export interface AdTask {
  id: string;
  advertiserId: string;
  title: string;
  description: string;
  adType: 'video' | 'banner' | 'interstitial';
  reward: number;
  isActive: boolean;
  createdAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  jobSeekerId: string;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  appliedAt: string;
  coverLetter?: string;
  resumeUrl?: string;
}

export interface GigSubmission {
  id: string;
  gigId: string;
  jobSeekerId: string;
  proofUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  reviewedAt?: string;
}

export interface WalletTransaction {
  id: string;
  type: 'earning' | 'withdrawal' | 'topup';
  amount: number;
  description: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}
