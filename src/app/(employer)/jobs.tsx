import { RecruitmentSync } from '@/components/RecruitmentSync';
import { useState } from 'react';
import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SwitchToggle } from '@/components/ui/SwitchToggle';
import { useEmployer } from '@/hooks/useEmployer';
import { formatRupiah } from '@/utils/format';
import { jobStatus, statusFilters } from '@/utils/jobEditor';
import { salaryUnits } from '@/utils/searchJobs';

const body = 'text-sm leading-5 text-slate-600 dark:text-slate-300';

export default function EmployerJobsScreen() {
  const { jobs, draft, toggleJob } = useEmployer();
  const [filter, setFilter] = useState<typeof statusFilters[number]>('Semua');
  const visible = jobs.filter(job => filter === 'Semua' || jobStatus(job) === filter);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-3 px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Lowongan saya</Text>
      <RecruitmentSync />
      <Button title={draft ? 'Lanjutkan draf' : 'Buat lowongan baru'}
        onPress={() => router.push({ pathname: '/(employer)/post-job', params: { editId: '' } })} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
        {statusFilters.map(status => (
          <Pressable key={status} accessibilityRole="button" accessibilityState={{ selected: status === filter }}
            className="min-h-11 justify-center" onPress={() => setFilter(status)}>
            <View className={status === filter ? 'rounded-full bg-primary px-3 py-2' : 'rounded-full bg-slate-200 px-3 py-2 dark:bg-slate-800'}>
              <Text className={status === filter ? 'font-bold text-slate-950' : 'font-semibold text-slate-700 dark:text-slate-200'}>{status}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
      {[false, true].map(sample => {
        const entries = visible.filter(job => job.sample === sample);
        if (sample && !entries.length) return null;
        return (
          <View key={String(sample)} className="gap-3">
            <Text className="text-base font-black text-slate-900 dark:text-white">{sample ? 'Contoh' : 'Milik saya'} · {entries.length}</Text>
            {sample && <Text className={body}>Gunakan data contoh untuk mencoba fitur rekrutmen di perangkat ini.</Text>}
            {!entries.length && <Card><Text className={body}>{filter === 'Semua' ? 'Anda belum menerbitkan lowongan.' : 'Tidak ada lowongan Anda dengan status ini.'}</Text></Card>}
            {entries.map(job => {
              const status = jobStatus(job);
              return (
                <Card key={job.id} className="gap-2">
                  <View className="flex-row flex-wrap gap-2">
                    <Badge label={status} variant={status === 'Aktif' ? 'success' : 'neutral'} />
                    {job.boosted && status === 'Aktif' && <Badge label="Unggulan" variant="accent" />}
                  </View>
                  <Text className="text-lg font-black text-slate-900 dark:text-white">{job.title}</Text>
                  <Text className={body}>{job.company} · {job.location}</Text>
                  <Text className={body}>{formatRupiah(job.salary)}/{salaryUnits[job.salaryType]} · {job.workMode}</Text>
                  <Text className={body}>Batas lamaran {job.deadline}</Text>
                  {!job.expired && (
                    <View className="min-h-11 flex-row items-center justify-between gap-3">
                      <Text className={'flex-1 ' + body}>Tampilkan di pencarian</Text>
                      <SwitchToggle value={job.active} accessibilityLabel={'Tampilkan ' + job.title + ' di pencarian'}
                        onValueChange={async active => {
                          if (!await toggleJob(job.id, active)) Alert.alert('Status belum berubah', 'Periksa kembali batas lamaran.');
                        }} />
                    </View>
                  )}
                  <View className="flex-row flex-wrap gap-2">
                    <Button title={'Pelamar (' + job.applicantCount + ')'} variant="outline"
                      onPress={() => router.push({ pathname: '/(employer)/applicants', params: { jobId: job.id } })} />
                    {!sample && <Button title="Edit" variant="outline"
                      onPress={() => router.push({ pathname: '/(employer)/post-job', params: { editId: job.id } })} />}
                    {status === 'Aktif' && <Button title={job.boosted ? 'Kelola Boost' : 'Boost'}
                      onPress={() => router.push({ pathname: '/(employer)/boost/[id]', params: { id: job.id } })} />}
                  </View>
                </Card>
              );
            })}
          </View>
        );
      })}
    </ScrollView>
  );
}
