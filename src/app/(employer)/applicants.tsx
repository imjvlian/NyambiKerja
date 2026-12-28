import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { RecruitmentSync } from '@/components/RecruitmentSync';
import { SubmissionCard } from '@/components/SubmissionCard';
import { Button } from '@/components/ui/Button';
import { useEmployer } from '@/hooks/useEmployer';

export default function ApplicantsScreen() {
  const router = useRouter();
  const { jobId } = useLocalSearchParams<{ jobId?: string }>();
  const { jobs, submissions: all } = useEmployer();
  const submissions = all.filter(item => !jobId || item.jobId === jobId);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Pelamar</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/(employer)/freelancers')}
          className="min-h-11 flex-row items-center gap-2 rounded-full bg-primary px-4">
          <Ionicons name="search" size={16} color="#020617" />
          <Text className="font-bold text-slate-950">Cari freelancer</Text>
        </Pressable>
      </View>
      <Text className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Tinjau lamaran masuk dan perbarui status seleksi.
      </Text>
      <RecruitmentSync />

      <Button title="Proyek freelance" variant="outline" className="mt-4" onPress={() => router.push('/projects')} />
      {!!jobId && (
        <Pressable accessibilityRole="button" className="mt-3 min-h-11 flex-row items-center gap-2 rounded-xl bg-slate-200 px-3 dark:bg-slate-800"
          onPress={() => router.setParams({ jobId: '' })}>
          <Text className="flex-1 font-bold text-slate-900 dark:text-white">{jobs.find(job => job.id === jobId)?.title ?? 'Lowongan'}</Text>
          <Text className="font-semibold text-lime-800 dark:text-primary">Lihat semua</Text>
        </Pressable>
      )}
      <View className="mt-6 gap-3">
        <Text className="font-bold text-slate-900 dark:text-slate-100">Lamaran masuk ({submissions.length})</Text>
        {submissions.map(item => <SubmissionCard key={item.id} item={item} />)}
        {!submissions.length && <Text className="text-slate-600 dark:text-slate-300">Belum ada lamaran masuk.</Text>}
      </View>
    </ScrollView>
  );
}
