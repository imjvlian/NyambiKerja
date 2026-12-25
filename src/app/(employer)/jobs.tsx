import { useState } from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { JOBS } from '@/data/mock';
import { formatRupiah } from '@/utils/format';
import { useAppStore } from '@/store/useAppStore';

export default function EmployerJobsScreen() {
  const router = useRouter();
  const theme = useAppStore((s) => s.theme);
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
                <Badge label={active ? 'Aktif' : 'Nonaktif'} variant={active ? 'success' : 'neutral'} />
              </View>
              <View className="mt-3 flex-row items-center justify-between">
                <Text className="text-sm text-slate-500 dark:text-slate-300">Tampilkan di pencarian</Text>
                <Switch
                  value={active}
                  onValueChange={(v) => setActiveMap((m) => ({ ...m, [job.id]: v }))}
                  trackColor={{ false: theme === 'dark' ? '#334155' : '#CBD5E1', true: '#65A30D' }}
                  thumbColor="#FFFFFF"
                />
              </View>
              <Button title="Lihat pelamar" variant="outline" className="mt-3" onPress={() => router.push('/(employer)/applicants')} />
            </Card>
          );
        })}
      </View>

      <Button title="Buat lowongan baru" className="mt-5" onPress={() => router.push('/(employer)/post-job')} />
    </ScrollView>
  );
}
