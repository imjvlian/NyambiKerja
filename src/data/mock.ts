import type { AdTask, Gig, Job } from '@/types';

export const JOBS: Job[] = [
  {
    id: 'job-1',
    title: 'Mobile App Developer',
    company: 'TechSolusi Indonesia',
    description:
      'Membangun aplikasi pencarian kerja dan sampingan dengan React Native + Expo. Kamu akan mengerjakan fitur baru, memperbaiki bug, dan kolaborasi dengan tim desain.',
    location: 'Jakarta (Hybrid)',
    salary: 8000000,
    salaryType: 'bulan',
    jobType: 'full_time',
    category: 'Teknologi',
    requirements: ['React Native / Expo', 'TypeScript', 'Git'],
    benefits: ['BPJS Kesehatan', 'THR', 'Laptop perusahaan'],
    deadline: '2027-01-31',
  },
  {
    id: 'job-2',
    title: 'Graphic Designer',
    company: 'Kreasi Visual',
    description:
      'Desain konten media sosial dan materi branding untuk klien UMKM dan startup.',
    location: 'Bandung (Remote)',
    salary: 5000000,
    salaryType: 'bulan',
    jobType: 'part_time',
    category: 'Desain',
    requirements: ['Figma', 'Photoshop', 'Portofolio'],
    benefits: ['Jam fleksibel', 'Bisa remote'],
    deadline: '2027-01-15',
  },
  {
    id: 'job-3',
    title: 'Content Writer',
    company: 'Media Nusantara',
    description:
      'Menulis artikel dan konten digital untuk website, dengan riset keyword sederhana.',
    location: 'Remote',
    salary: 3500000,
    salaryType: 'bulan',
    jobType: 'freelance',
    category: 'Tulisan',
    requirements: ['Bahasa Indonesia baik', 'Dasar SEO'],
    benefits: ['Work from home', 'Per artikel'],
    deadline: '2027-01-10',
  },
  {
    id: 'job-4',
    title: 'Staff Admin Online Shop',
    company: 'Toko Berkah Jaya',
    description:
      'Membalas chat pelanggan, input pesanan, dan rekap penjualan harian.',
    location: 'Surabaya',
    salary: 4500000,
    salaryType: 'bulan',
    jobType: 'full_time',
    category: 'Administrasi',
    requirements: ['Ms. Excel dasar', 'Komunikasi baik'],
    benefits: ['Makan siang', 'BPJS'],
    deadline: '2027-02-01',
  },
];

export const GIGS: Gig[] = [
  {
    id: 'gig-1',
    title: 'Follow Instagram & Like 3 Postingan',
    description: 'Follow akun brand dan sukai 3 postingan terbaru mereka.',
    platform: 'instagram',
    reward: 2500,
    quota: 100,
    remainingQuota: 42,
    proofRequired: 'Screenshot profil yang sudah di-follow',
    steps: ['Buka link Instagram brand', 'Tekan Follow', 'Like 3 postingan terbaru', 'Screenshot sebagai bukti'],
  },
  {
    id: 'gig-2',
    title: 'Review Google Maps (5 Bintang)',
    description: 'Berikan ulasan jujur di Google Maps untuk kafe mitra.',
    platform: 'google_maps',
    reward: 5000,
    quota: 50,
    remainingQuota: 13,
    proofRequired: 'Screenshot ulasan yang terkirim',
    steps: ['Buka lokasi di Google Maps', 'Beri rating 5 bintang', 'Tulis ulasan singkat', 'Screenshot sebagai bukti'],
  },
  {
    id: 'gig-3',
    title: 'Like Video TikTok',
    description: 'Tonton video sampai selesai lalu tekan like.',
    platform: 'tiktok',
    reward: 1500,
    quota: 200,
    remainingQuota: 87,
    proofRequired: 'Screenshot video yang sudah di-like',
    steps: ['Buka video TikTok', 'Tonton sampai selesai', 'Tekan tombol like', 'Screenshot sebagai bukti'],
  },
];

export const AD_TASKS: AdTask[] = [
  { id: 'ad-1', title: 'Tonton Video Iklan (30 detik)', format: 'Video', points: 100 },
  { id: 'ad-2', title: 'Klik Banner Promo', format: 'Banner', points: 50 },
  { id: 'ad-3', title: 'Iklan Layar Penuh', format: 'Layar penuh', points: 200 },
];

export const NOTIFICATIONS = [
  { id: 'n1', title: 'Lamaran diterima', desc: 'Selamat! Lamaran Graphic Designer di Kreasi Visual diterima.', time: 'Baru saja' },
  { id: 'n2', title: 'Reward sampingan masuk', desc: 'Rp5.000 dari task Review Google Maps sudah masuk saldo.', time: '1 jam lalu' },
  { id: 'n3', title: 'Task baru di dekatmu', desc: 'Ada 12 task sampingan baru di kota kamu.', time: 'Hari ini' },
];

export const JOB_TYPE_LABELS: Record<string, string> = {
  full_time: 'Full time',
  part_time: 'Part time',
  freelance: 'Freelance',
  contract: 'Contract',
};
