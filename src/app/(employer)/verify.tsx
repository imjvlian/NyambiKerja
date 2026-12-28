import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { RatingModal } from '@/components/ui/RatingModal';
import { useAppStore } from '@/store/useAppStore';

type Status = 'pending' | 'approved' | 'rejected';

interface Submission {
  id: string;
  gigTitle: string;
  worker: string;
  proof: string;
  date: string;
  initialStatus: Status;
}

const INITIAL: Submission[] = [
  { id: 's1', gigTitle: 'Ikuti Instagram & Sukai 3 Postingan', worker: 'Budi Santoso', proof: 'Tangkapan layar profil', date: '25 Des 2026', initialStatus: 'pending' },
  { id: 's2', gigTitle: 'Ulasan Google Maps (5 Bintang)', worker: 'Siti Rahayu', proof: 'Tangkapan layar ulasan', date: '24 Des 2026', initialStatus: 'approved' },
  { id: 's3', gigTitle: 'Sukai Video TikTok', worker: 'Ahmad Fauzi', proof: 'Tangkapan layar video', date: '24 Des 2026', initialStatus: 'pending' },
];

const LABELS: Record<Status, string> = { pending: 'Menunggu', approved: 'Disetujui', rejected: 'Ditolak' };
const VARIANTS: Record<Status, 'warning' | 'success' | 'error'> = { pending: 'warning', approved: 'success', rejected: 'error' };

function SmallButton({ label, className, textClassName, onPress }: { label: string; className: string; textClassName: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className={`rounded-lg px-4 py-2.5 ${className}`}>
      <Text className={`text-sm font-bold ${textClassName}`}>{label}</Text>
    </Pressable>
  );
}

export default function VerifyScreen() {
  const [statuses, setStatuses] = useState<Record<string, Status>>(() =>
    Object.fromEntries(INITIAL.map((s) => [s.id, s.initialStatus])),
  );
  const ratings = useAppStore((s) => s.ratings);
  const addRating = useAppStore((s) => s.addRating);
  const [selectedWorker, setSelectedWorker] = useState<string | null>(null);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Verifikasi task</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Daftar contoh di bawah tidak mengubah saldo. Buka bukti tugas lokal untuk memproses imbalan.
      </Text>

      <Button title="Buka bukti tugas lokal" className="mt-4" onPress={() => router.push('/(employer)/proofs')} />
      <View className="mt-5 gap-3">
        {INITIAL.map((s) => {
          const status = statuses[s.id];
          const myRating = ratings.find((r) => r.targetKind === 'worker' && r.targetKey === s.worker)?.stars;
          return (
            <Card key={s.id}>
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{s.gigTitle}</Text>
                  <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">{s.worker}</Text>
                  <Text className="mt-1 text-xs text-slate-400">Bukti: {s.proof} · {s.date}</Text>
                </View>
                <Badge label={LABELS[status]} variant={VARIANTS[status]} />
              </View>

              <View className="mt-3 h-20 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-700">
                <Text className="text-xs font-semibold uppercase text-slate-400">Pratinjau Bukti</Text>
              </View>

              {status === 'approved' ? (
                myRating !== undefined ? (
                  <View className="mt-3">
                    <Badge label={`Dinilai ${myRating}/5 oleh Anda`} variant="success" />
                  </View>
                ) : (
                  <Button title="Beri Rating Pekerja" variant="outline" className="mt-3" onPress={() => setSelectedWorker(s.worker)} />
                )
              ) : null}
              {status === 'pending' ? (
                <View className="mt-3 flex-row gap-3">
                  <SmallButton label="Setujui" className="flex-1 items-center bg-green-600" textClassName="text-white" onPress={() => setStatuses((m) => ({ ...m, [s.id]: 'approved' }))} />
                  <SmallButton label="Tolak" className="flex-1 items-center bg-red-500" textClassName="text-white" onPress={() => setStatuses((m) => ({ ...m, [s.id]: 'rejected' }))} />
                </View>
              ) : null}
            </Card>
          );
        })}
      </View>

      <RatingModal
        visible={selectedWorker !== null}
        title="Beri Rating Pekerja"
        subtitle={selectedWorker ? `Bagaimana kinerja ${selectedWorker} pada tugas ini?` : ''}
        onClose={() => setSelectedWorker(null)}
        onSubmit={(stars, comment) => {
          if (selectedWorker) addRating({ targetKind: 'worker', targetKey: selectedWorker, stars, comment });
        }}
      />
    </ScrollView>
  );
}
