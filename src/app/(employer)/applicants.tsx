import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { APPLICATION_STATUS_LABELS, type ApplicationStatus } from '@/types';

interface Applicant {
  id: string;
  name: string;
  jobTitle: string;
  date: string;
  initialStatus: ApplicationStatus;
}

const INITIAL: Applicant[] = [
  { id: 'a1', name: 'Budi Santoso', jobTitle: 'Mobile App Developer', date: '25 Des 2026', initialStatus: 'submitted' },
  { id: 'a2', name: 'Siti Rahayu', jobTitle: 'Graphic Designer', date: '24 Des 2026', initialStatus: 'viewed' },
  { id: 'a3', name: 'Ahmad Fauzi', jobTitle: 'Content Writer', date: '23 Des 2026', initialStatus: 'interview' },
  { id: 'a4', name: 'Rina Wijaya', jobTitle: 'Staff Admin Online Shop', date: '22 Des 2026', initialStatus: 'accepted' },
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
  const [statuses, setStatuses] = useState<Record<string, ApplicationStatus>>(() =>
    Object.fromEntries(INITIAL.map((a) => [a.id, a.initialStatus])),
  );

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Pelamar</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Tinjau lamaran masuk dan majukan statusnya: Terkirim, Dilihat, Wawancara, hingga keputusan akhir.
      </Text>

      <View className="mt-5 gap-3">
        {INITIAL.map((a) => {
          const status = statuses[a.id];
          const next = NEXT_ACTION[status];
          const isFinal = status === 'accepted' || status === 'rejected';
          return (
            <Card key={a.id}>
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{a.name}</Text>
                  <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">{a.jobTitle}</Text>
                  <Text className="mt-1 text-xs text-slate-400">{a.date}</Text>
                </View>
                <Badge label={APPLICATION_STATUS_LABELS[status]} variant={STATUS_VARIANTS[status]} />
              </View>
              {!isFinal && next ? (
                <View className="mt-4 flex-row gap-3">
                  <Button title={next.label} className="flex-1" onPress={() => setStatuses((s) => ({ ...s, [a.id]: next.next }))} />
                  <Button title="Tolak" variant="danger" className="flex-1" onPress={() => setStatuses((s) => ({ ...s, [a.id]: 'rejected' }))} />
                </View>
              ) : null}
            </Card>
          );
        })}
      </View>
    </ScrollView>
  );
}
