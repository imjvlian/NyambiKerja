import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { JobCard } from '@/components/JobCard';
import { JOBS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';

export default function SavedJobsScreen() {
  const router = useRouter();
  const savedJobIds = useAppStore((s) => s.savedJobIds);
  const unsaveJob = useAppStore((s) => s.unsaveJob);

  const savedJobs = JOBS.filter((j) => savedJobIds.includes(j.id));

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <View className="mt-4 flex-row items-start justify-between">
        <Pressable onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={20} color="#D4FF00" />
        </Pressable>
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Lowongan Tersimpan</Text>
        <View className="p-2" />
      </View>

      {savedJobs.length === 0 ? (
        <View className="mt-12 items-center">
          <Ionicons name="bookmark-outline" size={48} color="#94A3B8" />
          <Text className="mt-4 text-lg font-black text-slate-900 dark:text-white">Belum ada lowongan tersimpan</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300 text-center px-6">
            Simpan lowongan yang Anda sukai dari halaman Beranda atau Pencarian Lowongan untuk ditemukan nanti di sini.
          </Text>
          <Pressable
            onPress={() => router.push('/(jobseeker)/lowongan')}
            className="mt-6 items-center py-2">
            <Text className="font-bold text-primary-700 dark:text-primary">Telusuri Lowongan</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <Text className="mt-5 text-sm text-slate-500 dark:text-slate-300">
            {savedJobs.length} lowongan tersimpan
          </Text>
          {savedJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              isSaved={true}
              onSave={() => unsaveJob(job.id)}
              onPress={() => router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } })}
            />
          ))}
        </>
      )}
    </ScrollView>
  );
}
