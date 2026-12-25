import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

type Status = 'pending' | 'accepted' | 'rejected';

interface Applicant {
  id: string;
  name: string;
  jobTitle: string;
  date: string;
  initialStatus: Status;
}

const INITIAL: Applicant[] = [
  { id: 'a1', name: 'Budi Santoso', jobTitle: 'Mobile App Developer', date: '25 Des 2026', initialStatus: 'pending' },
  { id: 'a2', name: 'Siti Rahayu', jobTitle: 'Graphic Designer', date: '24 Des 2026', initialStatus: 'pending' },
  { id: 'a3', name: 'Ahmad Fauzi', jobTitle: 'Content Writer', date: '23 Des 2026', initialStatus: 'rejected' },
];

const LABELS: Record<Status, string> = { pending: 'Menunggu', accepted: 'Diterima', rejected: 'Ditolak' };
const VARIANTS: Record<Status, 'warning' | 'success' | 'error'> = { pending: 'warning', accepted: 'success', rejected: 'error' };

export default function ApplicantsScreen() {
  const [statuses, setStatuses] = useState<Record<string, Status>>(() =>
    Object.fromEntries(INITIAL.map((a) => [a.id, a.initialStatus])),
  );

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-900" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Pelamar</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Terima atau tolak lamaran masuk (demo lokal).</Text>

      <View className="mt-5 gap-3">
        {INITIAL.map((a) => {
          const status = statuses[a.id];
          return (
            <Card key={a.id}>
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{a.name}</Text>
                  <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">{a.jobTitle}</Text>
                  <Text className="mt-1 text-xs text-slate-400">{a.date}</Text>
                </View>
                <Badge label={LABELS[status]} variant={VARIANTS[status]} />
              </View>
              {status === 'pending' ? (
                <View className="mt-4 flex-row gap-3">
                  <Button title="Terima" className="flex-1" onPress={() => setStatuses((s) => ({ ...s, [a.id]: 'accepted' }))} />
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
