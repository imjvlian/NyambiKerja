import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { GigCard } from '@/components/GigCard';
import { JobCard } from '@/components/JobCard';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { GIGS, JOBS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

export default function JobseekerHome() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const balance = useAppStore((s) => s.balance);

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-900" contentContainerClassName="px-5 pb-10 pt-6">
      <View className="flex-row items-start justify-between">
        <View>
          <Text className="text-2xl font-black text-slate-900 dark:text-white">Halo, {user?.name ?? 'Pengguna'}</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Mau cari kerja atau sampingan hari ini?</Text>
        </View>
        <View className="flex-row gap-2">
          <Pressable
            onPress={() => router.push('/(jobseeker)/notifications')}
            accessibilityLabel="Notifikasi"
            className="h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
            <Ionicons name="notifications-outline" size={20} color="#0F172A" />
          </Pressable>
          <ThemeToggle />
        </View>
      </View>

      <Pressable
        onPress={() => router.push('/(jobseeker)/search')}
        className="mt-5 flex-row items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-700 dark:bg-slate-800">
        <Ionicons name="search" size={18} color="#94A3B8" />
        <Text className="text-base text-slate-400">Cari lowongan atau sampingan...</Text>
      </Pressable>

      <Pressable
        onPress={() => router.push('/(jobseeker)/wallet')}
        className="mt-4 flex-row items-center justify-between rounded-2xl bg-slate-900 p-4 dark:bg-slate-800">
        <View>
          <Text className="text-xs font-semibold uppercase text-slate-400">Saldo kamu</Text>
          <Text className="mt-1 text-2xl font-black text-white">{formatRupiah(balance)}</Text>
        </View>
        <View className="flex-row items-center gap-1">
          <Text className="font-bold text-primary">Dompet</Text>
          <Ionicons name="chevron-forward" size={18} color="#D4FF00" />
        </View>
      </Pressable>

      <View className="mb-3 mt-7 flex-row items-center justify-between">
        <Text className="text-lg font-black text-slate-900 dark:text-white">Lowongan terbaru</Text>
        <Pressable onPress={() => router.push('/(jobseeker)/search')}>
          <Text className="text-sm font-bold text-primary-700 dark:text-primary">Lihat semua</Text>
        </Pressable>
      </View>
      {JOBS.slice(0, 3).map((job) => (
        <JobCard key={job.id} job={job} onPress={() => router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } })} />
      ))}

      <View className="mb-3 mt-5 flex-row items-center justify-between">
        <Text className="text-lg font-black text-slate-900 dark:text-white">Sampingan cepat</Text>
        <Pressable onPress={() => router.push('/(jobseeker)/gigs')}>
          <Text className="text-sm font-bold text-primary-700 dark:text-primary">Lihat semua</Text>
        </Pressable>
      </View>
      {GIGS.slice(0, 2).map((gig) => (
        <GigCard key={gig.id} gig={gig} onPress={() => router.push({ pathname: '/(jobseeker)/gig/[id]', params: { id: gig.id } })} />
      ))}
    </ScrollView>
  );
}
