import { useState } from 'react';
import { SubmissionCard } from '@/components/SubmissionCard';
import { Pressable, ScrollView, Text, View } from 'react-native';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import BackButton from '@/components/BackButton';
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
  const router = useRouter();
  const statuses = useAppStore((s) => s.applications);
  const submissions = useAppStore(s => s.submissions);
  const updateApplicationStatus = useAppStore((s) => s.updateApplicationStatus);
  const ratings = useAppStore((s) => s.ratings);
  const addRating = useAppStore((s) => s.addRating);
  const [ratingTarget, setRatingTarget] = useState<string | null>(null);

  return (
    <ScrollView className="flex-1 bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      <BackButton className="mb-4" />
      <Text className="text-2xl font-black text-slate-100">Pelamar</Text>
      <Text className="mt-1 text-sm text-slate-400">
        Tinjau lamaran masuk dan majukan statusnya: Terkirim, Dilihat, Wawancara, hingga keputusan akhir.
      </Text>

      <View className="mt-6 gap-3">
        <Text className="font-bold text-slate-100">Lamaran perangkat ini ({submissions.length})</Text>
        {submissions.map(item => <SubmissionCard key={item.id} item={item} />)}
        <Text className="mt-3 font-bold text-slate-400">Contoh pelamar</Text>
        {INITIAL.map((a) => {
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
                  <Text className="font-bold text-slate-100 leading-tight">{a.name}</Text>
                  <Text className="mt-0.5 text-sm text-slate-400">{a.jobTitle}</Text>
                  <Text className="mt-1 text-xs text-slate-500">{a.date}</Text>
                  <View className="mt-1.5 flex-row items-center gap-1.5">
                    <StarRating value={a.ratingAvg} size={13} showValue />
                    <Text className="text-xs text-slate-400">({a.ratingCount} ulasan)</Text>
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

      {/* ============ REKOMENDASI FREELANCER ============ */}
      <View className="mt-8 gap-3">
        <Text className="text-sm font-bold text-slate-300 uppercase tracking-wider">
          Rekomendasi Freelancer
        </Text>
        <View className="space-y-3">
          {FREELANCERS.map((freelancer) => (
            <Pressable
              key={freelancer.id}
              onPress={() =>
                router.push(`/(employer)/freelancer/${freelancer.id}` as any)
              }
              className="active:opacity-60 w-full"
            >
              <Card className="p-4">
                <View className="flex-row items-center gap-3">
                  <View className="h-11 w-11 items-center justify-center rounded-full bg-primary border-2 border-slate-700">
                    <Text className="text-2xl font-black text-slate-950">
                      {freelancer.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View className="flex-1 min-w-0">
                    <Text className="font-bold text-slate-100 leading-tight">
                      {freelancer.name}
                    </Text>
                    <Text className="mt-0.5 text-sm text-slate-400">
                      {freelancer.location}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <Ionicons name="star" size={16} color="#D4FF00" />
                    <Text className="text-xs font-bold text-slate-300">
                      {freelancer.ratingAvg.toFixed(1)}
                    </Text>
                    <Text className="text-xs text-slate-500">({freelancer.ratingCount})</Text>
                  </View>
                </View>
                <View className="mt-3 flex-row flex-wrap gap-1.5">
                  {freelancer.skills.slice(0, 4).map((skill: string) => (
                    <Pressable
                      key={skill}
                      className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700"
                    >
                      <Text className="text-xs text-slate-300 capitalize">
                        {skill}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <View className="mt-3 flex-row items-center justify-between">
                  <View className="flex-row items-center gap-1">
                    <Ionicons name="briefcase-outline" size={14} color="#94A3B8" />
                    <Text className="text-xs text-slate-400">
                      {freelancer.portfolios.length} portofolio
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <Ionicons name="construct-outline" size={14} color="#94A3B8" />
                    <Text className="text-xs text-slate-400">
                      {freelancer.services.length} layanan
                    </Text>
                  </View>
                </View>
              </Card>
            </Pressable>
          ))}
        </View>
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
