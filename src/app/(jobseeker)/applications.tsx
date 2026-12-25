import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { JOBS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';

export default function ApplicationsScreen() {
  const router = useRouter();
  const appliedJobIds = useAppStore((s) => s.appliedJobIds);

  const appliedJobs = JOBS.filter((j) => appliedJobIds.includes(j.id));
  const examples = JOBS.filter((j) => !appliedJobIds.includes(j.id)).slice(0, 2);

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-900" contentContainerClassName="px-5 pb-10 pt-6">
      <Pressable onPress={() => router.back()}>
        <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
      </Pressable>
      <Text className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Lamaran saya</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Status lamaran pekerjaan yang kamu ajukan.</Text>

      <View className="mt-5 gap-3">
        {appliedJobs.map((job) => (
          <Card key={job.id}>
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1">
                <Text className="font-bold text-slate-900 dark:text-white">{job.title}</Text>
                <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">{job.company}</Text>
              </View>
              <Badge label="Menunggu" variant="warning" />
            </View>
          </Card>
        ))}
        {examples.map((job) => (
          <Card key={job.id}>
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1">
                <Text className="font-bold text-slate-900 dark:text-white">{job.title}</Text>
                <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">{job.company} · contoh lama</Text>
              </View>
              <Badge label={job.id === 'job-2' ? 'Diterima' : 'Ditolak'} variant={job.id === 'job-2' ? 'success' : 'error'} />
            </View>
          </Card>
        ))}
        {appliedJobs.length === 0 ? (
          <Text className="mt-2 text-sm text-slate-400">Belum ada lamaran baru dari sesi ini. Contoh status di atas adalah data demo.</Text>
        ) : null}
      </View>
    </ScrollView>
  );
}
