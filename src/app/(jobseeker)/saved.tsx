import { JOBS } from '@/data/mock';
import { useJobs } from '@/hooks/useEmployer';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { JobCard } from '@/components/JobCard';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { useAppStore } from '@/store/useAppStore';

export default function SavedJobsScreen() {
  const jobs = useJobs();
  const router = useRouter();
  const savedJobIds = useAppStore((s) => s.savedJobIds);
  const unsaveJob = useAppStore((s) => s.unsaveJob);

  const listings = useAppStore(s => s.catalog.listings);
  const archived = savedJobIds.filter(id => !jobs.some(job => job.id === id));
  const savedJobs = jobs.filter((j) => savedJobIds.includes(j.id));

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <ScreenHeading title="Lowongan tersimpan" />

      {savedJobIds.length === 0 ? (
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
            {savedJobIds.length} lowongan tersimpan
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
          {archived.map(id => (
            <View key={id} className="mt-3 flex-row items-center gap-3 rounded-2xl bg-slate-100 p-4 dark:bg-slate-900">
              <View className="flex-1">
                <Text className="font-bold text-slate-900 dark:text-white">
                  {listings.find(row => row.job.id === id)?.job.title ?? JOBS.find(job => job.id === id)?.title ?? 'Lowongan'}
                </Text>
                <Text className="text-slate-500 dark:text-slate-300">Tidak tersedia</Text>
              </View>
              <Pressable accessibilityRole="button" className="min-h-12 justify-center px-2" onPress={() => unsaveJob(id)}>
                <Text className="font-bold text-primary-700 dark:text-primary">Hapus</Text>
              </Pressable>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}
