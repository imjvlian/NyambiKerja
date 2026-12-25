import { View, Text, SafeAreaView, StatusBar, ScrollView } from 'react-native';
import { useIsDark } from '../../store/themeStore';
import { Input } from '../../components/ui/Input';
import { JobCard } from '../../components/JobCard';
import { GigCard } from '../../components/GigCard';
import { useAuthStore } from '../../store/authStore';
import { Link } from 'expo-router';
import type { Job, Gig } from '../../types';

const MOCK_JOBS: Job[] = [
  {
    id: 'job_1',
    employerId: 'emp_1',
    title: 'Mobile App Developer',
    company: 'TechSolusi Indonesia',
    description: 'Membangun aplikasi mobile dengan React Native dan Expo.',
    location: 'Jakarta, ID',
    salary: '8.000.000',
    salaryType: 'per_month',
    jobType: 'full_time',
    category: 'Teknologi',
    requirements: ['React Native', 'TypeScript', 'Expo'],
    benefits: ['BPJS', 'THR', 'Laptop'],
    deadline: '2026-12-31',
    isActive: true,
    createdAt: '2026-12-20',
  },
  {
    id: 'job_2',
    employerId: 'emp_2',
    title: 'Graphic Designer',
    company: 'Kreasi Visual',
    description: 'Desain grafis untuk media sosial dan branding.',
    location: 'Bandung, ID',
    salary: '5.000.000',
    salaryType: 'per_month',
    jobType: 'part_time',
    category: 'Desain',
    requirements: ['Figma', 'Photoshop', 'Illustrator'],
    benefits: ['Flexible jam', 'Remote'],
    deadline: '2027-01-15',
    isActive: true,
    createdAt: '2026-12-18',
  },
  {
    id: 'job_3',
    employerId: 'emp_3',
    title: 'Content Writer',
    company: 'Media Nusantara',
    description: 'Menulis artikel dan konten digital untuk website.',
    location: 'Remote',
    salary: '3.500.000',
    salaryType: 'per_month',
    jobType: 'freelance',
    category: 'Tulisan',
    requirements: ['Bahasa Indonesia', 'SEO'],
    benefits: ['Work from home'],
    deadline: '2027-01-10',
    isActive: true,
    createdAt: '2026-12-15',
  },
];

const MOCK_GIGS: Gig[] = [
  {
    id: 'gig_1',
    employerId: 'emp_1',
    title: 'Follow Instagram & Like Posting',
    description: 'Follow akun Instagram dan like 3 postingan terbaru.',
    category: 'social_media',
    platform: 'instagram',
    reward: 2500,
    rewardType: 'per_task',
    location: 'Online',
    quota: 100,
    remainingQuota: 50,
    isActive: true,
    createdAt: '2026-12-20',
    proofRequired: 'Screenshot',
  },
  {
    id: 'gig_2',
    employerId: 'emp_2',
    title: 'Review Google Maps',
    description: 'Berikan ulasan 5 bintang untuk kafe di tempat Anda.',
    category: 'review',
    platform: 'google_maps',
    reward: 5000,
    rewardType: 'per_task',
    location: 'Lokasi Anda',
    quota: 50,
    remainingQuota: 30,
    isActive: true,
    createdAt: '2026-12-19',
    proofRequired: 'Screenshot',
  },
  {
    id: 'gig_3',
    employerId: 'emp_3',
    title: 'Like Video TikTok',
    description: 'Like dan tonton video TikTok hingga selesai.',
    category: 'social_media',
    platform: 'tiktok',
    reward: 1500,
    rewardType: 'per_task',
    location: 'Online',
    quota: 200,
    remainingQuota: 100,
    isActive: true,
    createdAt: '2026-12-18',
    proofRequired: 'Screenshot',
  },
];

export default function JobseekerHome() {
  const isDark = useIsDark();
  const { user } = useAuthStore();

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-5 pb-10">
        <View className="pb-5">
          <Text className="text-3xl font-black text-slate-900 dark:text-white mb-1">
            Halo, {user?.name || 'Pengguna'}
          </Text>
          <Text className="text-sm text-slate-500 dark:text-slate-400">
            Temukan pekerjaan dan sampingan terbaik
          </Text>
        </View>

        <View className="mb-5">
          <Input
            placeholder="Cari lowongan atau sampingan..."
            value=""
            onChangeText={() => {}}
          />
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-slate-900 dark:text-white mb-3">
            Lowongan Terbaru
          </Text>
          {MOCK_JOBS.map((item) => (
            <JobCard key={item.id} job={item} onPress={() => {}} />
          ))}
        </View>

        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-lg font-bold text-slate-900 dark:text-white">Sampingan Cepat</Text>
            <Link href="/(jobseeker)/gigs">
              <Text className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                Lihat semua →
              </Text>
            </Link>
          </View>
          {MOCK_GIGS.map((item) => (
            <GigCard key={item.id} gig={item} onPress={() => {}} />
          ))}
        </View>

        <View className="h-[80px]" />
      </ScrollView>
    </SafeAreaView>
  );
}

