import { RecruitmentSync } from '@/components/RecruitmentSync';
import { useEmployer } from '@/hooks/useEmployer';
import { withReviews } from '@/utils/projectReviews';
import { useState } from 'react';
import { SubmissionCard } from '@/components/SubmissionCard';
import { Pressable, ScrollView, Text, View } from 'react-native';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FreelancerCard } from '@/components/FreelancerCard';
import { RatingModal } from '@/components/ui/RatingModal';
import { StarRating } from '@/components/ui/StarRating';
import { useAppStore } from '@/store/useAppStore';
import { APPLICATION_STATUS_LABELS, type ApplicationStatus } from '@/types';
import { FREELANCERS } from '@/data/mock';

interface Applicant {
  id: string;
  jobId: string;
  name: string;
  email: string;
  jobTitle: string;
  date: string;
  ratingAvg: number;
  ratingCount: number;
  initialStatus: ApplicationStatus;
}

export const INITIAL: Applicant[] = [
  { id: 'a1', jobId: 'job-1', name: 'Budi Santoso', email: 'budi.santoso@email.com', jobTitle: 'Mobile App Developer', date: '25 Des 2026', ratingAvg: 4.8, ratingCount: 12, initialStatus: 'submitted' },
  { id: 'a2', jobId: 'job-2', name: 'Siti Rahayu', email: 'siti.rahayu@email.com', jobTitle: 'Graphic Designer', date: '24 Des 2026', ratingAvg: 4.9, ratingCount: 8, initialStatus: 'viewed' },
  { id: 'a3', jobId: 'job-3', name: 'Ahmad Fauzi', email: 'ahmad.fauzi@email.com', jobTitle: 'Content Writer', date: '23 Des 2026', ratingAvg: 4.5, ratingCount: 5, initialStatus: 'interview' },
  { id: 'a4', jobId: 'job-4', name: 'Rina Wijaya', email: 'rina.wijaya@email.com', jobTitle: 'Staff Admin Online Shop', date: '22 Des 2026', ratingAvg: 5.0, ratingCount: 9, initialStatus: 'accepted' },
];

const STATUS_VARIANTS: Record<ApplicationStatus, 'warning' | 'info' | 'accent' | 'success' | 'error'> = {
  submitted: 'warning',
  viewed: 'info',
  interview: 'accent',
  accepted: 'success',
  rejected: 'error',
};

const NEXT_ACTION: Partial<Record<ApplicationStatus, { label: string; next: ApplicationStatus }>> = {
  submitted: { label: 'Tandai Dilihat', next: 'viewed' },
  viewed: { label: 'Undang Wawancara', next: 'interview' },
  interview: { label: 'Terima', next: 'accepted' },
};

export default function ApplicantsScreen() {
  const projects = useAppStore(s => s.projects);
  const router = useRouter();
  const statuses = useAppStore((s) => s.applications);
  const { jobId } = useLocalSearchParams<{ jobId?: string }>();
  const { jobs, submissions: all } = useEmployer();
  const submissions = all.filter(item => !jobId || item.jobId === jobId);
  const connected = useAppStore(s => !!s.user?.authId);
  const samples = connected ? [] : INITIAL.filter(item => !jobId || item.jobId === jobId);
  const updateApplicationStatus = useAppStore((s) => s.updateApplicationStatus);
  const ratings = useAppStore((s) => s.ratings);
  const addRating = useAppStore((s) => s.addRating);
  const [ratingTarget, setRatingTarget] = useState<string | null>(null);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Pelamar</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/(employer)/freelancers')}
          className="min-h-11 flex-row items-center gap-2 rounded-full bg-primary px-4">
          <Ionicons name="search" size={16} color="#020617" />
          <Text className="font-bold text-slate-950">Cari freelancer</Text>
        </Pressable>
      </View>
      <Text className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Tinjau lamaran masuk dan perbarui status seleksi.
      </Text>
      <RecruitmentSync />

      <Button title="Proyek freelance" variant="outline" className="mt-4" onPress={() => router.push('/projects')} />
      {!!jobId && (
        <Pressable accessibilityRole="button" className="mt-3 min-h-11 flex-row items-center gap-2 rounded-xl bg-slate-200 px-3 dark:bg-slate-800"
          onPress={() => router.setParams({ jobId: '' })}>
          <Text className="flex-1 font-bold text-slate-900 dark:text-white">{jobs.find(job => job.id === jobId)?.title ?? 'Lowongan'}</Text>
          <Text className="font-semibold text-lime-800 dark:text-primary">Lihat semua</Text>
        </Pressable>
      )}
      <View className="mt-6 gap-3">
        <Text className="font-bold text-slate-900 dark:text-slate-100">{connected ? 'Lamaran masuk' : 'Lamaran perangkat ini'} ({submissions.length})</Text>
        {submissions.map(item => <SubmissionCard key={item.id} item={item} />)}
        {!!samples.length && <Text className="mt-3 font-bold text-slate-600 dark:text-slate-400">Contoh pelamar</Text>}
        {samples.map((a) => {
          const applicationKey = `${a.jobId}:${a.id}`;
          const status = statuses[applicationKey] ?? a.initialStatus;
          const myRating = ratings.find((r) => r.targetKind === 'worker' && r.targetKey === a.name)?.stars;
          const next = NEXT_ACTION[status];
          const isFinal = status === 'accepted' || status === 'rejected';
          return (
            <Card key={a.id} className="p-4">
              <Pressable
                onPress={() => router.push(`/(employer)/pelamar/${a.id}` as Href)}
                className="flex-row items-start justify-between gap-3"
              >
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-slate-100 leading-tight">{a.name}</Text>
                  <Text className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{a.jobTitle}</Text>
                  <Text className="mt-1 text-xs text-slate-500">{a.date}</Text>
                  <View className="mt-1.5 flex-row items-center gap-1.5">
                    <StarRating value={a.ratingAvg} size={13} showValue />
                    <Text className="text-xs text-slate-600 dark:text-slate-400">({a.ratingCount} ulasan)</Text>
                  </View>
                </View>
                <Badge label={APPLICATION_STATUS_LABELS[status]} variant={STATUS_VARIANTS[status]} />
              </Pressable>
              {!isFinal && next ? (
                <View className="mt-4 flex-row gap-3">
                  <Button
                    title={next.label}
                    className="flex-1"
                    onPress={() => updateApplicationStatus(a.jobId, a.id, next.next)}
                  />
                  <Button title="Tolak" variant="danger" className="flex-1" onPress={() => updateApplicationStatus(a.jobId, a.id, 'rejected')} />
                </View>
              ) : null}
              {status === 'accepted' ? (
                myRating !== undefined ? (
                  <View className="mt-3">
                    <Badge label={`Dinilai ${myRating}/5 oleh Anda`} variant="success" />
                  </View>
                ) : (
                  <Button title="Beri Rating Pekerja" variant="outline" className="mt-3 w-full" onPress={() => setRatingTarget(a.name)} />
                )
              ) : null}
            </Card>
          );
        })}
      </View>

      <View className="mt-8 gap-3">
        <Text className="text-lg font-bold text-slate-900 dark:text-white">Rekomendasi freelancer</Text>
        {FREELANCERS.slice(0, 3).map(person => <FreelancerCard key={person.id} person={withReviews(person, projects)} />)}
      </View>

      <RatingModal
        visible={ratingTarget !== null}
        title="Beri Rating Pekerja"
        subtitle={ratingTarget ? `Bagaimana kinerja ${ratingTarget} pada lowongan ini?` : ''}
        onClose={() => setRatingTarget(null)}
        onSubmit={(stars, comment) => {
          if (ratingTarget) addRating({ targetKind: 'worker', targetKey: ratingTarget, stars, comment });
        }}
      />
    </ScrollView>
  );
}
