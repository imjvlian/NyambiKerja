import { useEffect, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { JobCard } from '@/components/JobCard';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { JOBS } from '@/data/mock';
import { useAppStore, useGpsLocation } from '@/store/useAppStore';
import { isBoostEffective, jobDistanceKm } from '@/utils/location';

const CITY_OPTIONS = ['Jakarta', 'Bandung', 'Surabaya', 'Semarang', 'Yogyakarta', 'Medan', 'Makassar', 'Denpasar'];

export default function SearchScreen() {
  const router = useRouter();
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
  const boostedForMe = new Set(
    boostedEntries
      .filter((e) => isBoostEffective(e.reach, JOBS.find((j) => j.id === e.jobId)?.location ?? '', userLocation))
      .map((e) => e.jobId),
  );
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Semua');
  const [locationOptionsVisible, setLocationOptionsVisible] = useState(false);

  const categories = useMemo(() => ['Semua', ...Array.from(new Set(JOBS.map((j) => j.category)))], []);

  const localJobs = JOBS.filter((j) => j.location.split('(')[0].trim().toLowerCase() === userLocation.trim().toLowerCase());
  const otherJobs = JOBS.filter((j) => j.location.split('(')[0].trim().toLowerCase() !== userLocation.trim().toLowerCase());

  const localSorted = [...localJobs].sort((a, b) => {
    const jobA = jobDistanceKm(a.location, userLocation);
    const jobB = jobDistanceKm(b.location, userLocation);
    return jobA - jobB || Number(boostedForMe.has(b.id)) - Number(boostedForMe.has(a.id));
  });
  const otherSorted = [...otherJobs].sort((a, b) => Number(boostedForMe.has(b.id)) - Number(boostedForMe.has(a.id)));

  const sorted = [...localSorted, ...otherSorted];

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Pencarian Lowongan</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Temukan lowongan yang sesuai dengan keahlian dan lokasi Anda.
      </Text>

      {/* Satu baris: search bar besar kiri + tombol lokasi kecil (ikon) kanan */}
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

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-4" contentContainerClassName="gap-2 pr-2">
        {categories.map((c) => {
          const active = category === c;
          return (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              className={`rounded-full px-3.5 py-2 ${active ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}
            >
              <Text className={`text-sm font-bold ${active ? 'text-slate-950' : 'text-slate-600 dark:text-slate-200'}`}>
                {c}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text className="mb-3 mt-5 text-sm text-slate-500 dark:text-slate-300">
        {sorted.length} lowongan ditemukan
      </Text>
      {sorted.map((job) => (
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
      {sorted.length === 0 ? (
        <Text className="mt-8 text-center text-base text-slate-400">Tidak ada lowongan yang cocok. Coba kata kunci lain.</Text>
      ) : null}
    </ScrollView>
  );
}