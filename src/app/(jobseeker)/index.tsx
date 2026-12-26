import { useEffect, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useRouter } from 'expo-router';
import { AdTaskCard } from '@/components/AdTaskCard';
import { GigCard } from '@/components/GigCard';
import { JobCard } from '@/components/JobCard';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { AD_TASKS, GIGS, JOBS, NOTIFICATIONS } from '@/data/mock';
import { useAppStore, useGpsLocation } from '@/store/useAppStore';
import type { Job } from '@/types';
import { formatRupiah } from '@/utils/format';
import { isBoostEffective, jobDistanceKm } from '@/utils/location';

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

const CITY_OPTIONS = ['Jakarta', 'Bandung', 'Surabaya', 'Semarang', 'Yogyakarta', 'Medan', 'Makassar', 'Denpasar'];

export default function JobseekerHome() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const balance = useAppStore((s) => s.balance);
  const skills = useAppStore((s) => s.skills);
  const boostedEntries = useAppStore((s) => s.boostedEntries);
  const userLocation = useAppStore((s) => s.location);
  const setLocation = useAppStore((s) => s.setLocation);
  const { start: detectGps } = useGpsLocation();

  useEffect(() => {
    detectGps();
  }, [detectGps]);

  const savedJobIds = useAppStore((s) => s.savedJobIds);
  const saveJob = useAppStore((s) => s.saveJob);
  const unsaveJob = useAppStore((s) => s.unsaveJob);
  const boostedForMe = useMemo(
    () =>
      new Set(
        boostedEntries
          .filter((e) => isBoostEffective(e.reach, JOBS.find((j) => j.id === e.jobId)?.location ?? '', userLocation))
          .map((e) => e.jobId),
      ),
    [boostedEntries, userLocation],
  );
  const readNotificationIds = useAppStore((s) => s.readNotificationIds);
  const unreadCount = NOTIFICATIONS.filter((n) => n.unread && !readNotificationIds.includes(n.id)).length;
  const [locationOptionsVisible, setLocationOptionsVisible] = useState(false);
  const [query, setQuery] = useState('');

  const recommendations = useMemo(() => {
    const items = JOBS.map((job) => ({
      job,
      percent: matchPercent(job, skills),
      distance: jobDistanceKm(job.location, userLocation),
    }));
    const localSorted = items.filter((i) => i.job.location.split('(')[0].trim().toLowerCase() === userLocation.trim().toLowerCase()).sort((a, b) => {
      const jobA = a.distance;
      const jobB = b.distance;
      return jobA - jobB || Number(boostedForMe.has(b.job.id)) - Number(boostedForMe.has(a.job.id));
    });
    const otherSorted = items.filter((i) => i.job.location.split('(')[0].trim().toLowerCase() !== userLocation.trim().toLowerCase()).sort((a, b) => b.percent - a.percent || Number(boostedForMe.has(b.job.id)) - Number(boostedForMe.has(a.job.id)));
    return [...otherSorted, ...localSorted].slice(0, 3);
  }, [skills, boostedForMe, userLocation]);

  const premiumGigs = useMemo(() => [...GIGS].sort((a, b) => b.reward - a.reward).slice(0, 3), []);

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      {/* ============ HEADER ============ */}
      <View className="flex-row items-start justify-between mb-4">
        <View className="flex-1 pr-3">
          <Text className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Selamat datang, {user?.name ?? 'Pengguna'}
          </Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Temukan lowongan dan pekerjaan sampingan yang sesuai untuk Anda.
          </Text>
        </View>
        <NotificationBell count={unreadCount} onPress={() => router.push('/(jobseeker)/notifications')} />
      </View>

      {/* Search & Location */}
      <View className="mt-5 flex-row items-center gap-2">
        <View className="flex-1">
          <Input value={query} onChangeText={setQuery} placeholder="Cari lowongan..." />
        </View>
        <Pressable
          onPress={() => setLocationOptionsVisible(!locationOptionsVisible)}
          className="flex-row items-center gap-2 px-3 py-2.5 rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 shadow-sm min-h-[56px]"
        >
          <Ionicons name="location-outline" size={18} color="#D4FF00" />
          <Text className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate uppercase tracking-wider" numberOfLines={1}>
            {userLocation}
          </Text>
        </Pressable>
      </View>

      {locationOptionsVisible && (
        <Card className="mt-3 shadow-xl">
          <Text className="font-bold text-slate-900 dark:text-white mb-4 text-lg">Pilih Lokasi</Text>
          <View className="flex-row flex-wrap gap-2">
            {CITY_OPTIONS.map((city) => {
              const active = city === userLocation;
              return (
                <Pressable
                  key={city}
                  onPress={() => {
                    setLocation(city);
                    setLocationOptionsVisible(false);
                  }}
                  className={`rounded-xl px-4 py-2.5 text-center font-bold ${active ? 'bg-primary text-slate-950' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'}`}
                >
                  <Text className={`uppercase tracking-wider ${active ? 'text-slate-950' : 'text-slate-700 dark:text-slate-200'}`}>
                    {city}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>
      )}

      {/* Balance Card */}
      <Pressable
        onPress={() => router.push('/(jobseeker)/wallet')}
        className="mt-6 flex-row items-center justify-between rounded-3xl bg-gradient-to-r from-slate-900 to-slate-800 dark:from-slate-900 dark:to-slate-950 p-6 shadow-xl"
      >
        <View>
          <Text className="text-xs font-black text-slate-400 uppercase tracking-wider">Saldo Anda</Text>
          <Text className="mt-1 text-3xl font-black text-white">{formatRupiah(balance)}</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Text className="font-bold text-white text-sm uppercase tracking-wider">Dompet</Text>
          <Ionicons name="chevron-forward" size={20} color="#D4FF00" />
        </View>
      </Pressable>

      {/* Recommendations */}
      <View className="mb-2 mt-10 flex-row items-center justify-between">
        <Text className="text-xl font-black text-slate-900 dark:text-white">Rekomendasi untuk Anda</Text>
        <Pressable onPress={() => router.push('/(jobseeker)/lowongan')}>
          <Text className="text-sm font-bold text-primary-700 dark:text-primary uppercase tracking-wider">Lihat Semua</Text>
        </Pressable>
      </View>
      <Text className="mb-4 text-sm text-slate-500 dark:text-slate-400">
        {skills.length > 0
          ? `Lokasi terdekat dari ${userLocation} terlebih dahulu, lalu keahlian: ${skills.join(', ')}.`
          : 'Urutkan berdasarkan lokasi terdekat. Lengkapi keahlian pada profil untuk rekomendasi yang lebih relevan.'}
      </Text>
      {recommendations.map(({ job, percent, distance }) => (
        <JobCard
          key={job.id}
          job={job}
          matchPercent={percent}
          boosted={boostedForMe.has(job.id)}
          distanceLabel={distance === 0 ? undefined : `${distance} km`}
          isSaved={savedJobIds.includes(job.id)}
          onSave={() => {
            if (savedJobIds.includes(job.id)) unsaveJob(job.id);
            else saveJob(job.id);
          }}
          onPress={() => router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } })}
        />
      ))}
      {skills.length === 0 ? (
        <Pressable onPress={() => router.push('/(jobseeker)/edit-profile')}>
          <Text className="mt-6 block text-center font-bold text-primary-700 dark:text-primary uppercase tracking-wider">
            Lengkapi Keahlian pada Profil
          </Text>
        </Pressable>
      ) : null}

      {/* Ad Tasks */}
      <View className="mt-10">
        <AdTaskCard ad={AD_TASKS[0]} />
      </View>

      {/* Gigs */}
      <View className="mb-4 mt-10 flex-row items-center justify-between">
        <Text className="text-xl font-black text-slate-900 dark:text-white">Pekerjaan Sampingan Berimbalan Tinggi</Text>
        <Pressable onPress={() => router.push('/(jobseeker)/gigs')}>
          <Text className="text-sm font-bold text-primary-700 dark:text-primary uppercase tracking-wider">Lihat Semua</Text>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-3 px-1">
          {premiumGigs.map((gig) => (
            <View key={gig.id} className="w-72 shrink-0">
              <GigCard gig={gig} onPress={() => router.push({ pathname: '/(jobseeker)/gig/[id]', params: { id: gig.id } })} />
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Latest Jobs */}
      <View className="mb-4 mt-10 flex-row items-center justify-between">
        <Text className="text-xl font-black text-slate-900 dark:text-white">Lowongan Terbaru</Text>
        <Pressable onPress={() => router.push('/(jobseeker)/lowongan')}>
          <Text className="text-sm font-bold text-primary-700 dark:text-primary uppercase tracking-wider">Lihat Semua</Text>
        </Pressable>
      </View>
      <View className="flex-row gap-3">
        {[...JOBS]
          .sort((a, b) => Number(boostedForMe.has(b.id)) - Number(boostedForMe.has(a.id)))
          .slice(0, 3)
          .map((job) => (
            <JobCard
              key={job.id}
              job={job}
              boosted={boostedForMe.has(job.id)}
              isSaved={savedJobIds.includes(job.id)}
              onSave={() => {
                if (savedJobIds.includes(job.id)) unsaveJob(job.id);
                else saveJob(job.id);
              }}
              onPress={() => router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } })}
            />
          ))}
      </View>
    </ScrollView>
  );
}
