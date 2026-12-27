import type { AdTask, Freelancer, Gig, Job } from '@/types';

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
    companyRating: 4.7,
    companyRatingCount: 32,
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
    companyRating: 4.8,
    companyRatingCount: 18,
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
    companyRating: 4.6,
    companyRatingCount: 12,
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
    companyRating: 4.9,
    companyRatingCount: 25,
    deadline: '2027-02-01',
  },
];

export const GIGS: Gig[] = [
  {
    id: 'gig-1',
    title: 'Ikuti Instagram & Sukai 3 Postingan',
    description: 'Ikuti akun merek dan sukai 3 postingan terbaru mereka.',
    platform: 'instagram',
    reward: 2500,
    quota: 100,
    remainingQuota: 42,
    employerName: 'Kopi Nusantara',
    employerRating: 4.8,
    employerRatingCount: 41,
    proofRequired: 'Tangkapan layar profil yang telah diikuti',
    steps: ['Buka tautan Instagram merek', 'Ketuk Ikuti', 'Sukai 3 postingan terbaru', 'Lampirkan tangkapan layar sebagai bukti'],
    timeLimitMinutes: 60,
  },
  {
    id: 'gig-2',
    title: 'Ulasan Google Maps (5 Bintang)',
    description: 'Berikan ulasan jujur di Google Maps untuk kafe mitra.',
    platform: 'google_maps',
    reward: 5000,
    quota: 50,
    remainingQuota: 13,
    employerName: 'Kafe Senja',
    employerRating: 4.9,
    employerRatingCount: 63,
    proofRequired: 'Tangkapan layar ulasan yang telah terkirim',
    steps: ['Buka lokasi di Google Maps', 'Berikan penilaian 5 bintang', 'Tulis ulasan singkat', 'Lampirkan tangkapan layar sebagai bukti'],
    timeLimitMinutes: 45,
  },
  {
    id: 'gig-3',
    title: 'Sukai Video TikTok',
    description: 'Tonton video hingga selesai, kemudian ketuk Suka.',
    platform: 'tiktok',
    reward: 1500,
    quota: 200,
    remainingQuota: 87,
    employerName: 'Studio Kreasi',
    employerRating: 4.7,
    employerRatingCount: 29,
    proofRequired: 'Tangkapan layar video yang telah disukai',
    steps: ['Buka video TikTok', 'Tonton sampai selesai', 'Ketuk tombol Suka', 'Lampirkan tangkapan layar sebagai bukti'],
    timeLimitMinutes: 30,
  },
];

export const AD_TASKS: AdTask[] = [
  { id: 'ad-1', title: 'Tonton Video Iklan (30 detik)', format: 'Video', points: 100 },
  { id: 'ad-2', title: 'Klik Banner Promo', format: 'Banner', points: 50 },
  { id: 'ad-3', title: 'Iklan Layar Penuh', format: 'Layar penuh', points: 200 },
];

export const NOTIFICATIONS = [
  { id: 'n1', title: 'Lamaran diterima', desc: 'Selamat! Lamaran Graphic Designer di Kreasi Visual diterima.', time: 'Baru saja', unread: true },
  { id: 'n2', title: 'Imbalan sampingan telah masuk', desc: 'Rp5.000 dari tugas Ulasan Google Maps telah masuk ke saldo.', time: '1 jam lalu', unread: true },
  { id: 'n3', title: 'Tugas baru di dekat Anda', desc: 'Ada 12 pekerjaan sampingan baru di kota Anda.', time: 'Hari ini', unread: false },
];

export const EMPLOYER_NOTIFICATIONS = [
  { id: 'e1', title: 'Pelamar baru', desc: 'Budi Santoso melamar sebagai Mobile App Developer.', time: 'Baru saja', unread: true },
  { id: 'e2', title: 'Bukti tugas menunggu verifikasi', desc: '8 bukti pekerjaan sampingan menunggu persetujuan Anda.', time: '2 jam lalu', unread: true },
  { id: 'e3', title: 'Pengisian saldo berhasil', desc: 'Saldo perusahaan telah terisi sebesar Rp1.000.000.', time: 'Kemarin', unread: false },
];

export const BOOST_PACKAGES = [
  { id: 'boost-3', days: 3, price: 25000, popular: false },
  { id: 'boost-7', days: 7, price: 75000, popular: true },
  { id: 'boost-30', days: 30, price: 150000, popular: false },
];

export const JOB_TYPE_LABELS: Record<string, string> = {
  full_time: 'Full time',
  part_time: 'Part time',
  freelance: 'Freelance',
  contract: 'Contract',
};

export const FREELANCERS: Freelancer[] = [
  {
    id: 'fl-1',
    name: 'Budi Santoso',
    email: 'budi.santoso@email.com',
    photo: undefined,
    role: 'job_seeker',
    skills: ['React Native', 'TypeScript', 'Figma', 'UI/UX Design'],
    ratingAvg: 4.8,
    ratingCount: 12,
    location: 'Jakarta',
    bio: 'Mobile App Developer dengan pengalaman 3 tahun membangun aplikasi React Native dan Expo untuk startup.',
    portfolios: [
      { id: 'p1', title: 'E-Commerce App', description: 'Aplikasi belanja online lengkap dengan pembayaran dan keranjang.', mediaKind: 'image', url: '', createdAt: '2026-10-01' },
      { id: 'p2', title: 'Task Management', description: 'Sistem manajemen tugas dan proyek untuk tim remote.', mediaKind: 'image', url: '', createdAt: '2026-08-15' },
    ],
    services: [
      { title: 'Pengembangan Aplikasi Mobile', desc: 'React Native & Expo, iOS & Android', price: 'Rp 5.000.000 / project' },
      { title: 'Desain UI/UX', desc: 'Figma, prototipe, dan desain sistem', price: 'Rp 2.500.000 / project' },
    ],
  },
  {
    id: 'fl-2',
    name: 'Siti Rahayu',
    email: 'siti.rahayu@email.com',
    photo: undefined,
    role: 'job_seeker',
    skills: ['Figma', 'Photoshop', 'Illustrator', 'Branding'],
    ratingAvg: 4.9,
    ratingCount: 8,
    location: 'Bandung',
    bio: 'Graphic Designer spesialis desain konten media sosial dan materi branding untuk UMKM dan startup.',
    portfolios: [
      { id: 'p3', title: 'Branding Startup', description: 'Identitas visual lengkap untuk startup teknologi.', mediaKind: 'image', url: '', createdAt: '2026-09-10' },
      { id: 'p4', title: 'Kampanye Media Sosial', description: 'Serangkaian desain poster dan iklan digital.', mediaKind: 'image', url: '', createdAt: '2026-07-20' },
    ],
    services: [
      { title: 'Desain Grafis', desc: 'Logo, poster, dan materi branding', price: 'Rp 1.500.000 / project' },
      { title: 'Desain Media Sosial', desc: 'Konten Instagram, Facebook, TikTok', price: 'Rp 750.000 / paket' },
    ],
  },
  {
    id: 'fl-3',
    name: 'Ahmad Fauzi',
    email: 'ahmad.fauzi@email.com',
    photo: undefined,
    role: 'job_seeker',
    skills: ['Content Writing', 'SEO', 'Copywriting', 'Editing'],
    ratingAvg: 4.5,
    ratingCount: 5,
    location: 'Surabaya',
    bio: 'Content Writer dengan keahlian menulis artikel dan konten digital untuk website dengan riset keyword.',
    portfolios: [
      { id: 'p5', title: 'Blog Teknologi', description: 'Serangkaian artikel teknis dan tutorial pemrograman.', mediaKind: 'image', url: '', createdAt: '2026-06-05' },
    ],
    services: [
      { title: 'Content Writing', desc: 'Artikel, blog post, dan konten web', price: 'Rp 150.000 / artikel' },
      { title: 'Copywriting', desc: 'Saluran iklan dan teks persuasif', price: 'Rp 300.000 / iklan' },
    ],
  },
];

export const EMPLOYER_CONVERSATIONS = [
  {
    id: 'c1',
    worker: 'Budi Santoso',
    jobTitle: 'Mobile App Developer',
    initials: 'BS',
    unread: true,
    messages: [
      { id: 'm1', from: 'them' as const, text: 'Selamat pagi Pak, saya melamar lowongan Mobile App Developer.', time: '09:41' },
      { id: 'm2', from: 'me' as const, text: 'Selamat pagi Budi. Lamaran Anda sudah kami terima.', time: '10:15' },
    ],
  },
  {
    id: 'c2',
    worker: 'Siti Rahayu',
    jobTitle: 'Graphic Designer',
    initials: 'SR',
    unread: false,
    messages: [
      { id: 'm1', from: 'them' as const, text: 'Portofolio saya sudah saya kirimkan via email.', time: 'Kemarin' },
    ],
  },
  {
    id: 'c3',
    worker: 'Ahmad Fauzi',
    jobTitle: 'Content Writer',
    initials: 'AF',
    unread: false,
    messages: [
      { id: 'm1', from: 'them' as const, text: 'Apakah lowongan Content Writer masih tersedia?', time: 'Senin' },
    ],
  },
];
export const CONVERSATIONS = [
  {
    id: 'chat-1',
    company: 'TechSolusi Indonesia',
    jobTitle: 'Mobile App Developer',
    initials: 'TS',
    unread: true,
    messages: [
      { id: 'm1', from: 'them' as const, text: 'Selamat pagi. Profil Anda menarik perhatian tim kami setelah meninjau lamaran yang masuk.', time: '09:41' },
      { id: 'm2', from: 'me' as const, text: 'Terima kasih atas kesempatannya. Saya senang dapat mengikuti proses seleksi lebih lanjut.', time: '09:45' },
      { id: 'm3', from: 'them' as const, text: 'Apakah Anda tersedia untuk wawancara dalam minggu ini? Silakan pilih jadwal yang sesuai.', time: '09:52' },
    ],
  },
  {
    id: 'chat-2',
    company: 'Kreasi Visual',
    jobTitle: 'Graphic Designer',
    initials: 'KV',
    unread: true,
    messages: [
      { id: 'm1', from: 'them' as const, text: 'Portofolio Anda sudah kami terima. Berikutnya kami akan meninjau kesesuaiannya dengan kebutuhan proyek.', time: 'Kemarin' },
      { id: 'm2', from: 'me' as const, text: 'Baik, terima kasih informasinya. Saya siap memberikan revisi apabila diperlukan.', time: 'Kemarin' },
    ],
  },
  {
    id: 'chat-3',
    company: 'Media Nusantara',
    jobTitle: 'Content Writer',
    initials: 'MN',
    unread: false,
    messages: [
      { id: 'm1', from: 'them' as const, text: 'Terima kasih atas tulisan uji yang Anda kirimkan. Tim redaksi akan mempelajarinya terlebih dahulu.', time: 'Senin' },
    ],
  },
];
