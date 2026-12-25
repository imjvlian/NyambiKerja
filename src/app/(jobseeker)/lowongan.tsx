import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { JobCard } from '@/components/JobCard';
import { Input } from '@/components/ui/Input';
import { JOBS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';

export default function SearchScreen() {
  const router = useRouter();
  const boostedJobIds = useAppStore((s) => s.boostedJobIds);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Semua');

  const categories = useMemo(() => ['Semua', ...Array.from(new Set(JOBS.map((j) => j.category)))], []);
  const filtered = JOBS.filter((j) => {
    const inCategory = category === 'Semua' || j.category === category;
    const q = query.trim().toLowerCase();
    const inQuery = !q || `${j.title} ${j.company} ${j.category} ${j.location}`.toLowerCase().includes(q);
    return inCategory && inQuery;
  });
  const sorted = [...filtered].sort((a, b) => Number(boostedJobIds.includes(b.id)) - Number(boostedJobIds.includes(a.id)));

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Lowongan</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Temukan lowongan yang sesuai dengan keahlian dan preferensi Anda.</Text>

      <View className="mt-4">
        <Input value={query} onChangeText={setQuery} placeholder="Judul, perusahaan, atau lokasi..." />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-4" contentContainerClassName="gap-2 pr-2">
        {categories.map((c) => {
          const active = category === c;
          return (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              className={`rounded-full px-3.5 py-2 ${active ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}>
              <Text className={`text-sm font-bold ${active ? 'text-slate-950' : 'text-slate-600 dark:text-slate-200'}`}>{c}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text className="mb-3 mt-5 text-sm text-slate-500 dark:text-slate-300">
        {filtered.length} lowongan ditemukan
      </Text>
      {sorted.map((job) => (
        <JobCard key={job.id} job={job} boosted={boostedJobIds.includes(job.id)} onPress={() => router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } })} />
      ))}
      {filtered.length === 0 ? (
        <Text className="mt-8 text-center text-base text-slate-400">Tidak ada lowongan yang cocok. Coba kata kunci lain.</Text>
      ) : null}
    </ScrollView>
  );
}
