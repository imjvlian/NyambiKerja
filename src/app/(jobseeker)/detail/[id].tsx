import { View, Text, SafeAreaView, StatusBar, ScrollView, TouchableOpacity } from 'react-native';
import { useIsDark } from '../../../store/themeStore';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { Link } from 'expo-router';
import type { Job } from '../../../types';

const MOCK_JOB: Job = {
  id: 'job_1',
  employerId: 'emp_1',
  title: 'Mobile App Developer',
  company: 'TechSolusi Indonesia',
  description: 'Kami mencari Mobile App Developer yang berpengalaman dalam React Native dan Expo untuk membangun aplikasi pencarian pekerjaan dan sampingan. Tugas utama meliputi pengembangan fitur baru, perbaikan bug, dan kolaborasi dengan tim desain.',
  location: 'Jakarta, ID',
  salary: '8.000.000',
  salaryType: 'per_month',
  jobType: 'full_time',
  category: 'Teknologi',
  requirements: ['React Native', 'TypeScript', 'Expo', 'JavaScript', 'Git'],
  benefits: ['BPJS Kesehatan', 'THR', 'Laptop perusahaan', 'Asuransi', 'Makan siang gratis'],
  deadline: '2026-12-31',
  isActive: true,
  createdAt: '2026-12-20',
};

export default function JobDetailScreen() {
  const isDark = useIsDark();

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        <View className="h-48 bg-slate-100 dark:bg-slate-800" />
        <View className="p-4">
          <View className="mb-2">
            <Badge variant="accent">{MOCK_JOB.jobType.replace('_', ' ')}</Badge>
          </View>
          <Text className="text-sm font-semibold text-blue-600 dark:text-blue-400 mb-1">
            {MOCK_JOB.company}
          </Text>
          <Text className="text-3xl font-black text-slate-900 dark:text-white mb-5 leading-[32px]">
            {MOCK_JOB.title}
          </Text>
          <View className="flex-row gap-3 mb-5">
            <Text className="text-sm font-medium text-slate-500">📍 {MOCK_JOB.location}</Text>
            <Text className="text-sm font-medium text-slate-500">💰 {MOCK_JOB.salary}</Text>
          </View>

          <View className="mb-5">
            <Text className="text-lg font-bold text-slate-900 dark:text-white mb-2.5">
              Deskripsi Pekerjaan
            </Text>
            <Text className="text-sm text-slate-500 leading-[22px]">{MOCK_JOB.description}</Text>
          </View>

          <View className="mb-5">
            <Text className="text-lg font-bold text-slate-900 dark:text-white mb-2.5">
              Syarat &amp; Kualifikasi
            </Text>
            <View className="gap-2">
              {MOCK_JOB.requirements.map((req: string, i: number) => (
                <Text key={i} className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                  • {req}
                </Text>
              ))}
            </View>
          </View>

          <View className="mb-5">
            <Text className="text-lg font-bold text-slate-900 dark:text-white mb-2.5">
              Fasilitas
            </Text>
            <View className="gap-2">
              {MOCK_JOB.benefits.map((benefit: string, i: number) => (
                <Text key={i} className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                  • {benefit}
                </Text>
              ))}
            </View>
          </View>

          <View className="mb-5">
            <Text className="text-sm font-medium text-slate-400">
              Deadline: {MOCK_JOB.deadline}
            </Text>
          </View>

          <View className="gap-3 p-4">
            <Button title="Masukkan Lamaran" onPress={() => {}} className="w-full bg-lime-500" />
            <TouchableOpacity
              className="flex-row items-center justify-center gap-1.5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              onPress={() => {}}
            >
              <Text className="text-sm font-semibold text-slate-500">Bagikan</Text>
            </TouchableOpacity>
          </View>

          <View className="h-[80px]" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
