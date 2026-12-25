import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { JOBS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { APPLICATION_STATUS_LABELS, type ApplicationStatus, type Job } from '@/types';

const STATUS_VARIANTS: Record<ApplicationStatus, 'warning' | 'info' | 'accent' | 'success' | 'error'> = {
  submitted: 'warning',
  viewed: 'info',
  interview: 'accent',
  accepted: 'success',
  rejected: 'error',
};

const STEP_INDEX: Record<ApplicationStatus, number> = {
  submitted: 0,
  viewed: 1,
  interview: 2,
  accepted: 3,
  rejected: 3,
};

const STEP_LABELS = ['Terkirim', 'Dilihat', 'Wawancara', 'Hasil'] as const;

function StatusStepper({ status }: { status: ApplicationStatus }) {
  const current = STEP_INDEX[status];
  const lastLabel = status === 'accepted' ? 'Diterima' : status === 'rejected' ? 'Ditolak' : 'Hasil';
  return (
    <View className="mt-4">
      <View className="flex-row gap-1.5">
        {STEP_LABELS.map((_, i) => {
          const isRejectedLast = status === 'rejected' && i === 3;
          const filled = i <= current;
          return (
            <View
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                filled ? (isRejectedLast ? 'bg-red-500' : 'bg-primary') : 'bg-slate-200 dark:bg-slate-700'
              }`}
            />
          );
        })}
      </View>
      <View className="mt-1.5 flex-row">
        {STEP_LABELS.map((label, i) => (
          <Text
            key={label}
            className={`flex-1 text-[11px] font-semibold ${
              i === 0 ? 'text-left' : i === 3 ? 'text-right' : 'text-center'
            } ${i <= current ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400'}`}>
            {i === 3 ? lastLabel : label}
          </Text>
        ))}
      </View>
    </View>
  );
}

function ApplicationCard({ job, status, hint }: { job: Job; status: ApplicationStatus; hint?: string }) {
  return (
    <Card>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="font-bold text-slate-900 dark:text-white">{job.title}</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
            {job.company}
            {hint ? ` · ${hint}` : ''}
          </Text>
        </View>
        <Badge label={APPLICATION_STATUS_LABELS[status]} variant={STATUS_VARIANTS[status]} />
      </View>
      <StatusStepper status={status} />
    </Card>
  );
}

const EXAMPLE_STATUSES: Record<string, ApplicationStatus> = {
  'job-2': 'accepted',
  'job-3': 'interview',
  'job-4': 'viewed',
};

export default function ApplicationsScreen() {
  const router = useRouter();
  const appliedJobIds = useAppStore((s) => s.appliedJobIds);

  const appliedJobs = JOBS.filter((j) => appliedJobIds.includes(j.id));
  const examples = JOBS.filter((j) => !appliedJobIds.includes(j.id) && EXAMPLE_STATUSES[j.id]);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Pressable onPress={() => router.back()}>
        <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
      </Pressable>
      <Text className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Lamaran Saya</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Pantau perkembangan setiap lamaran yang telah Anda ajukan, dari terkirim hingga keputusan akhir.
      </Text>

      <View className="mt-5 gap-3">
        {appliedJobs.map((job) => (
          <ApplicationCard key={job.id} job={job} status="submitted" />
        ))}
        {examples.map((job) => (
          <ApplicationCard key={job.id} job={job} status={EXAMPLE_STATUSES[job.id]} hint="riwayat lamaran" />
        ))}
        {appliedJobs.length === 0 ? (
          <Text className="mt-2 text-sm text-slate-400">Belum ada lamaran baru pada sesi ini.</Text>
        ) : null}
      </View>
    </ScrollView>
  );
}
