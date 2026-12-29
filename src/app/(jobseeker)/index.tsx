import { ListStatus } from '@/components/ListStatus';
import { PromoBar } from '@/components/PromoBar';
import { useAccentColor } from '@/hooks/useAccentColor';
import { useBoosts, useGigs, useJobs } from '@/hooks/useEmployer';
import { useNotices } from '@/hooks/useNotices';
import { useEffect, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { useRouter } from 'expo-router';
import { GigCard } from '@/components/GigCard';
import { JobCard } from '@/components/JobCard';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { useAppStore, useGpsLocation } from '@/store/useAppStore';
import { matchPercent } from '@/utils/searchJobs';
import { prioritizePreferences } from '@/utils/jobPreferences';
import { formatRupiah } from '@/utils/format';
import { isBoostEffective, jobDistanceKm } from '@/utils/location';

const CITY_OPTIONS = ['Jakarta', 'Bandung', 'Surabaya', 'Semarang', 'Yogyakarta', 'Medan', 'Makassar', 'Denpasar'];

export default function JobseekerHome() {
  const accent = useAccentColor();
  const jobs = useJobs();
  const gigs = useGigs();
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const balance = useAppStore((s) => s.balance);
  const skills = useAppStore((s) => s.skills);
  const boostedEntries = useBoosts();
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
          .filter((e) => isBoostEffective(e.reach, jobs.find((j) => j.id === e.jobId)?.location ?? '', userLocation))
          .map((e) => e.jobId),
      ),
    [boostedEntries, userLocation, jobs],
  );
  const { unreadCount } = useNotices();
  const [locationOptionsVisible, setLocationOptionsVisible] = useState(false);

  const recommendations = useMemo(() => {
    const items = jobs.map((job) => ({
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
    return prioritizePreferences([...localSorted, ...otherSorted], user?.jobPreferences).slice(0, 3);
  }, [jobs, skills, boostedForMe, userLocation, user?.jobPreferences]);

  const claims = useAppStore(s => s.gigClaims);
  const premiumGigs = useMemo(() => gigs.filter(g => g.active && g.remainingQuota > 0 && !claims[g.id]).sort((a, b) => b.reward - a.reward).slice(0, 3), [gigs, claims]);

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      {/* ============ HEADER ============ */}
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text numberOfLines={2} className="text-2xl font-black text-slate-900 dark:text-white">
            Selamat datang, {user?.name ?? 'Pengguna'}
          </Text>
        </View>
        <NotificationBell count={unreadCount} onPress={() => router.push('/(jobseeker)/notifications')} />
      </View>

      {/* Search & Location */}
      <View className="mt-5 flex-row items-center gap-2">
        <View className="flex-1">
          <Pressable accessibilityRole="button" onPress={() => router.navigate('/(jobseeker)/lowongan')}
            className="min-h-[52px] flex-row items-center gap-2 rounded-xl border border-slate-200 px-4 dark:border-slate-700 dark:bg-slate-900">
            <Ionicons name="search" size={20} color="#8492A6" />
            <Text className="text-base text-slate-500 dark:text-slate-400">Cari lowongan</Text>
          </Pressable>
        </View>
        <Pressable
          onPress={() => setLocationOptionsVisible(!locationOptionsVisible)}
          className="max-w-[44%] flex-row items-center gap-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 min-h-[52px]"
        >
          <Ionicons name="location-outline" size={18} color={accent} />
          <Text className="shrink text-sm font-bold text-slate-900 dark:text-white" numberOfLines={1}>
            {userLocation}
          </Text>
        </Pressable>
      </View>

      {locationOptionsVisible && (
        <Card className="mt-3 shadow-xl">
          <Text className="font-bold text-slate-900 dark:text-white mb-4 text-lg">Pilih lokasi</Text>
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
        className="mt-4 flex-row items-center gap-3 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-4"
      >
        <View className="flex-1">
          <Text className="text-xs font-semibold text-slate-600 dark:text-slate-300">Saldo dompet</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{formatRupiah(balance)}</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Text className="font-bold text-lime-800 dark:text-primary text-sm">Dompet</Text>
          <Ionicons name="chevron-forward" size={20} color={accent} />
        </View>
      </Pressable>

      <PromoBar />

      {/* Recommendations */}
      <View className="mb-2 mt-4 min-h-[44px] flex-row items-center gap-2">
        <Text className="flex-1 text-lg font-bold text-slate-900 dark:text-white">Rekomendasi</Text>
        <Pressable accessibilityRole="button" className="min-h-11 justify-center" onPress={() => router.push('/(jobseeker)/lowongan')}>
          <Text className="text-sm font-bold text-lime-800 dark:text-primary">Lihat semua</Text>
        </Pressable>
      </View>
      <ListStatus source="jobs" emptyTitle={jobs.length ? undefined : 'Belum ada lowongan'} />
      {!!jobs.length && <Text className="mb-3 text-sm text-slate-600 dark:text-slate-400">
        {user?.jobPreferences ? 'Prioritas sesuai preferensi' : userLocation ? 'Sekitar ' + userLocation : 'Pilihan untuk Anda'}
      </Text>}
      {recommendations.map(({ job, percent, distance }) => (
        <JobCard
          key={job.id}
          job={job}
          matchPercent={percent}
          boosted={boostedForMe.has(job.id)}
          distanceLabel={Number.isFinite(distance) && distance > 0 ? `±${distance} km` : undefined}
          isSaved={savedJobIds.includes(job.id)}
          onSave={() => {
            if (savedJobIds.includes(job.id)) unsaveJob(job.id);
            else saveJob(job.id);
          }}
          onPress={() => router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } })}
        />
      ))}
      {skills.length === 0 ? (
        <Pressable accessibilityRole="button" className="min-h-11 items-center justify-center"
          onPress={() => router.push({ pathname: '/(jobseeker)/edit-profile', params: { field: 'skills' } })}>
          <Text className="font-bold text-lime-800 dark:text-primary">Tambah keahlian</Text>
        </Pressable>
      ) : null}

      {/* Gigs */}
      <View className="mb-1 mt-4 min-h-[44px] flex-row items-center gap-2">
        <Text className="flex-1 text-lg font-bold text-slate-900 dark:text-white">Sampingan pilihan</Text>
        <Pressable accessibilityRole="button" className="min-h-11 justify-center" onPress={() => router.push('/(jobseeker)/gigs')}>
          <Text className="text-sm font-bold text-lime-800 dark:text-primary">Lihat semua</Text>
        </Pressable>
      </View>
      <View>
        <ListStatus source="tasks" icon="layers-outline" emptyTitle={premiumGigs.length ? undefined : 'Belum ada tugas pilihan'} />
        {premiumGigs.map((gig) => (
          <View key={gig.id} className="w-full shrink-0">
            <GigCard gig={gig} onPress={() => router.push({ pathname: '/(jobseeker)/gig/[id]', params: { id: gig.id } })} />
          </View>
        ))}
      </View>

      {!!jobs.length && <>
      <View className="mb-1 mt-4 min-h-[44px] flex-row items-center gap-2">
        <Text className="flex-1 text-lg font-bold text-slate-900 dark:text-white">Lowongan terbaru</Text>
        <Pressable accessibilityRole="button" className="min-h-11 justify-center" onPress={() => router.push('/(jobseeker)/lowongan')}>
          <Text className="text-sm font-bold text-lime-800 dark:text-primary">Lihat semua</Text>
        </Pressable>
      </View>
      <View>
        {[...jobs]
          .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
          .slice(0, 3)
          .map((job) => (
            <View key={job.id} className="w-full shrink-0">
              <JobCard
                job={job}
                boosted={boostedForMe.has(job.id)}
                isSaved={savedJobIds.includes(job.id)}
                onSave={() => {
                  if (savedJobIds.includes(job.id)) unsaveJob(job.id);
                  else saveJob(job.id);
                }}
                onPress={() => router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } })}
              />
            </View>
          ))}
      </View>
      </>}
    </ScrollView>
  );
}
