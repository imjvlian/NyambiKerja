import { ScrollView, Text, View } from 'react-native';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { SubmissionCard } from '@/components/SubmissionCard';
import { JOBS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';

export default function ApplicationsScreen() {
  const records = useAppStore(s => s.submissions);
  const owner = useAppStore(s => s.applicantKey);
  const ids = useAppStore(s => s.appliedJobIds);
  const items = records.filter(item => item.owner === owner);
  const legacy = JOBS.filter(job => ids.includes(job.id) && !items.some(x => x.jobId === job.id));
  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <ScreenHeading title="Lamaran saya" />
      <Text className="text-sm text-slate-600 dark:text-slate-400">Pantau proses seleksi di perangkat ini.</Text>
      <View className="mt-4 gap-3">
        {items.map(item => <SubmissionCard key={item.id} item={item} />)}
        {legacy.map(job => <Text key={job.id} className="text-slate-700 dark:text-slate-200">{job.title} · Terkirim sebelum pembaruan</Text>)}
        {!items.length && !legacy.length && <Text className="text-slate-600 dark:text-slate-300">Belum ada lamaran.</Text>}
      </View>
    </ScrollView>
  );
}
