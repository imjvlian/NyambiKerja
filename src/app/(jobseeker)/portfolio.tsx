import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components/ui/Card';
import { useAppStore } from '@/store/useAppStore';
import { JOBS } from '@/data/mock';

export default function PortfolioScreen() {
  const router = useRouter();
  const savedJobIds = useAppStore((s) => s.savedJobIds);
  const unsaveJob = useAppStore((s) => s.unsaveJob);
  const savedCount = savedJobIds.length;

  const savedJobs = JOBS.filter((j) => savedJobIds.includes(j.id));

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <View className="flex-row items-center justify-between">
        <Pressable onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={20} color="#D4FF00" />
        </Pressable>
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Portofolio Saya</Text>
      </View>

      {savedCount === 0 ? (
        <View className="mt-12 items-center">
          <Ionicons name="bookmark-outline" size={48} color="#94A3B8" />
          <Text className="mt-4 text-lg font-black text-slate-900 dark:text-white">Belum ada portofolio tersimpan</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300 text-center px-6">
            Simpan lowongan yang Anda sukai dari halaman Beranda untuk ditemukan nanti di sini.
          </Text>
        </View>
      ) : (
        <View className="mt-6 space-y-4">
          {savedJobs.map((job) => (
            <Card key={job.id} className="p-4">
              <View className="flex-row items-start justify-between">
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{job.title}</Text>
                  <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">{job.company} · {job.location}</Text>
                </View>
                <Pressable
                  onPress={() => unsaveJob(job.id)}
                  className="p-1 rounded-full bg-red-100 dark:bg-red-900"
                >
                  <Ionicons name="close-outline" size={16} color="#EF4444" />
                </Pressable>
              </View>
              <Text className="mt-2 text-sm text-slate-500 dark:text-slate-300">{job.description}</Text>
              <View className="mt-3 flex-row gap-2">
                <Pressable
                  onPress={() => router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } })}
                  className="flex-1 btn-see-detail">
                    <Text className="text-sm font-medium text-primary-700 dark:text-primary">Lihat detail</Text>
                  </Pressable>
              </View>
            </Card>
          ))}
        </View>
      )}

      <View className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
        <Text className="text-lg font-bold text-slate-900 dark:text-white">Total portofolio: {savedCount}</Text>
      </View>
    </ScrollView>
  );
}