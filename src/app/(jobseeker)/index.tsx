import { useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AdTaskCard } from '@/components/AdTaskCard';
import { GigCard } from '@/components/GigCard';
import { JobCard } from '@/components/JobCard';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { AD_TASKS, GIGS, JOBS, NOTIFICATIONS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import type { Job } from '@/types';
import { formatRupiah } from '@/utils/format';

function matchPercent(job: Job, skills: string[]): number {
  if (skills.length === 0 || job.requirements.length === 0) return 0;
  const matched = job.requirements.filter((req) => {
    const r = req.toLowerCase();
    const firstPart = r.split('/')[0].trim();
    return skills.some((sk) => {
      const s = sk.toLowerCase();
      return r.includes(s) || s.includes(firstPart);
    });
  }).length;
  return Math.round((matched / job.requirements.length) * 100);
}

export default function JobseekerHome() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const balance = useAppStore((s) => s.balance);
  const skills = useAppStore((s) => s.skills);
  const boostedJobIds = useAppStore((s) => s.boostedJobIds);
  const readNotificationIds = useAppStore((s) => s.readNotificationIds);
  const unreadCount = NOTIFICATIONS.filter((n) => n.unread && !readNotificationIds.includes(n.id)).length;

  const recommendations = useMemo(
    () =>
      JOBS.map((job) => ({ job, percent: matchPercent(job, skills) }))
        .sort(
          (a, b) =>
            b.percent - a.percent ||
            Number(boostedJobIds.includes(b.job.id)) - Number(boostedJobIds.includes(a.job.id)) ||
            b.job.salary - a.job.salary,
        )
        .slice(0, 3),
    [skills, boostedJobIds],
  );

  const premiumGigs = useMemo(() => [...GIGS].sort((a, b) => b.reward - a.reward).slice(0, 3), []);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-2xl font-black text-slate-900 dark:text-white">Selamat datang, {user?.name ?? 'Pengguna'}</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
            Temukan lowongan dan pekerjaan sampingan yang sesuai untuk Anda.
          </Text>
        </View>
        <NotificationBell count={unreadCount} onPress={() => router.push('/(jobseeker)/notifications')} />
      </View>

      <Pressable
        onPress={() => router.push('/(jobseeker)/lowongan')}
        className="mt-5 flex-row items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-700 dark:bg-slate-900">
        <Ionicons name="search" size={18} color="#94A3B8" />
        <Text className="text-base text-slate-400">Cari lowongan...</Text>
      </Pressable>

      <Pressable
        onPress={() => router.push('/(jobseeker)/wallet')}
        className="mt-4 flex-row items-center justify-between rounded-2xl bg-slate-900 p-4 dark:bg-slate-900">
        <View>
          <Text className="text-xs font-semibold uppercase text-slate-400">Saldo Anda</Text>
          <Text className="mt-1 text-2xl font-black text-white">{formatRupiah(balance)}</Text>
        </View>
        <View className="flex-row items-center gap-1">
          <Text className="font-bold text-primary">Dompet</Text>
          <Ionicons name="chevron-forward" size={18} color="#D4FF00" />
        </View>
      </Pressable>

      <View className="mb-1 mt-7 flex-row items-center justify-between">
        <Text className="text-lg font-black text-slate-900 dark:text-white">Rekomendasi untuk Anda</Text>
        <Pressable onPress={() => router.push('/(jobseeker)/lowongan')}>
          <Text className="text-sm font-bold text-primary-700 dark:text-primary">Lihat Semua</Text>
        </Pressable>
      </View>
      <Text className="mb-3 text-sm text-slate-500 dark:text-slate-300">
        {skills.length > 0
          ? `Berdasarkan keahlian: ${skills.join(', ')}.`
          : 'Lengkapi keahlian pada profil untuk memperoleh rekomendasi yang relevan.'}
      </Text>
      {recommendations.map(({ job, percent }) => (
        <JobCard
          key={job.id}
          job={job}
          matchPercent={percent}
          boosted={boostedJobIds.includes(job.id)}
          onPress={() => router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } })}
        />
      ))}
      {skills.length === 0 ? (
        <Pressable onPress={() => router.push('/(jobseeker)/edit-profile')}>
          <Text className="font-bold text-primary-700 dark:text-primary">Lengkapi Keahlian pada Profil</Text>
        </Pressable>
      ) : null}

      <Text className="mb-3 mt-7 text-lg font-black text-slate-900 dark:text-white">Tugas Berhadiah</Text>
      <AdTaskCard ad={AD_TASKS[0]} />

      <View className="mb-3 mt-7 flex-row items-center justify-between">
        <Text className="text-lg font-black text-slate-900 dark:text-white">Pekerjaan Sampingan Berimbalan Tinggi</Text>
        <Pressable onPress={() => router.push('/(jobseeker)/gigs')}>
          <Text className="text-sm font-bold text-primary-700 dark:text-primary">Lihat Semua</Text>
        </Pressable>
      </View>
      {premiumGigs.map((gig) => (
        <GigCard key={gig.id} gig={gig} onPress={() => router.push({ pathname: '/(jobseeker)/gig/[id]', params: { id: gig.id } })} />
      ))}

      <View className="mb-3 mt-5 flex-row items-center justify-between">
        <Text className="text-lg font-black text-slate-900 dark:text-white">Lowongan Terbaru</Text>
        <Pressable onPress={() => router.push('/(jobseeker)/lowongan')}>
          <Text className="text-sm font-bold text-primary-700 dark:text-primary">Lihat Semua</Text>
        </Pressable>
      </View>
      {[...JOBS]
        .sort((a, b) => Number(boostedJobIds.includes(b.id)) - Number(boostedJobIds.includes(a.id)))
        .slice(0, 3)
        .map((job) => (
          <JobCard key={job.id} job={job} boosted={boostedJobIds.includes(job.id)} onPress={() => router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } })} />
        ))}
    </ScrollView>
  );
}
