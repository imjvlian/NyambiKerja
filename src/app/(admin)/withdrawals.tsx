import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { formatRupiah } from '@/utils/format';

type WithdrawStatus = 'pending' | 'approved' | 'rejected';

const REQUESTS = [
  { id: 'w1', name: 'Budi Santoso', method: 'Bank BCA', amount: 150000, date: '25 Des 2026' },
  { id: 'w2', name: 'Siti Rahayu', method: 'DANA', amount: 75000, date: '25 Des 2026' },
  { id: 'w3', name: 'Ahmad Fauzi', method: 'OVO', amount: 250000, date: '24 Des 2026' },
  { id: 'w4', name: 'Rina Wijaya', method: 'Bank BRI', amount: 50000, date: '24 Des 2026' },
];

const LABELS: Record<WithdrawStatus, string> = {
  pending: 'Menunggu',
  approved: 'Disetujui',
  rejected: 'Ditolak',
};

const VARIANTS: Record<WithdrawStatus, 'warning' | 'success' | 'error'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'error',
};

export default function WithdrawalsScreen() {
  const [statuses, setStatuses] = useState<Record<string, WithdrawStatus>>(() =>
    Object.fromEntries(REQUESTS.map((r) => [r.id, 'pending' as WithdrawStatus])),
  );

  const pendingTotal = REQUESTS.filter((r) => statuses[r.id] === 'pending').reduce((sum, r) => sum + r.amount, 0);
  const pendingCount = REQUESTS.filter((r) => statuses[r.id] === 'pending').length;

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Persetujuan Penarikan</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Periksa pengajuan penarikan saldo dan transfer dana setelah disetujui.
      </Text>

      <Card className="mt-5 flex-row items-center justify-between">
        <View>
          <Text className="text-xs font-semibold uppercase text-slate-400">Menunggu Persetujuan</Text>
          <Text className="mt-1 text-2xl font-black text-slate-900 dark:text-primary">{formatRupiah(pendingTotal)}</Text>
        </View>
        <Badge label={`${pendingCount} pengajuan`} variant="warning" />
      </Card>

      <View className="mt-5 gap-3">
        {REQUESTS.map((r) => {
          const status = statuses[r.id];
          return (
            <Card key={r.id}>
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{r.name}</Text>
                  <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                    {r.method} · {formatRupiah(r.amount)} · {r.date}
                  </Text>
                </View>
                <Badge label={LABELS[status]} variant={VARIANTS[status]} />
              </View>
              {status === 'pending' ? (
                <View className="mt-3 flex-row gap-3">
                  <Button title="Setujui" className="flex-1" onPress={() => setStatuses((s) => ({ ...s, [r.id]: 'approved' }))} />
                  <Button title="Tolak" variant="danger" className="flex-1" onPress={() => setStatuses((s) => ({ ...s, [r.id]: 'rejected' }))} />
                </View>
              ) : null}
            </Card>
          );
        })}
      </View>

      <Text className="mt-5 text-center text-xs leading-5 text-slate-400">
        Penarikan yang disetujui wajib ditransfer ke rekening atau e-wallet pemohon maksimal 1x24 jam pada hari kerja.
      </Text>
    </ScrollView>
  );
}
