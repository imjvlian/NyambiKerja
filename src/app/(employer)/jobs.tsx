import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { JOBS } from '@/data/mock';
import { formatRupiah } from '@/utils/format';
import { useAppStore } from '@/store/useAppStore';
import { SwitchToggle } from '@/components/ui/SwitchToggle';

export default function EmployerJobsScreen() {
  const router = useRouter();
  const boostedEntries = useAppStore((s) => s.boostedEntries);
  const boostedJobIds = boostedEntries.map((e) => e.jobId);
  const [activeMap, setActiveMap] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(JOBS.map((j) => [j.id, true])),
  );

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Lowongan saya</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Aktifkan atau nonaktifkan lowongan agar tampil atau tersembunyi dari pencarian.
      </Text>

      <View className="mt-5 gap-3">
        {JOBS.map((job) => {
          const active = activeMap[job.id];
          return (
            <Card key={job.id}>
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{job.title}</Text>
                  <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                    {job.location} · {formatRupiah(job.salary)}/{job.salaryType}
                  </Text>
                </View>
                <View className="items-end gap-2">
                  {boostedJobIds.includes(job.id) ? <Badge label="Unggulan" variant="accent" /> : null}
                  <Badge label={active ? 'Aktif' : 'Nonaktif'} variant={active ? 'success' : 'neutral'} />
                </View>
              </View>
              <View className="mt-3 flex-row items-center justify-between">
                <Text className="text-sm text-slate-500 dark:text-slate-300">Tampilkan di pencarian</Text>
                <SwitchToggle
                  value={active}
                  onValueChange={(v) => setActiveMap((m) => ({ ...m, [job.id]: v }))}
                  accessibilityLabel="Tampilkan lowongan di pencarian"
                />
              </View>
              <View className="mt-3 flex-row gap-3">
                <Button title="Lihat Pelamar" variant="outline" className="flex-1" onPress={() => router.push('/(employer)/applicants')} />
                <Button
                  title={boostedJobIds.includes(job.id) ? 'Kelola Boost' : 'Boost Lowongan'}
                  className="flex-1"
                  onPress={() => router.push({ pathname: '/(employer)/boost/[id]', params: { id: job.id } })}
                />
              </View>
            </Card>
          );
        })}
      </View>

      <Button title="Buat lowongan baru" className="mt-5" onPress={() => router.push('/(employer)/post-job')} />
    </ScrollView>
  );
}
