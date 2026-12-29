import { useRef, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { refreshWallet, useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';
import { withdrawalQueue, rejectionReasons as reasons, type Withdrawal } from '@/utils/withdrawals';

const filters = ['Menunggu', 'Selesai'] as const;
const statuses = {
  pending: { label: 'Menunggu', variant: 'warning' },
  approved: { label: 'Disetujui', variant: 'success' },
  rejected: { label: 'Ditolak', variant: 'error' },
} as const;

function dateTime(at: number) {
  return new Date(at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

function WithdrawalCard({ item }: { item: Withdrawal }) {
  const review = useAppStore(s => s.reviewWithdrawal);
  const owner = useAppStore(s => s.user?.authId);
  const locked = useRef(false);
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const reference = item.id.slice(-8);

  function confirm(approve: boolean) {
    if (locked.current || (!approve && !reason)) return;
    const effect = approve
      ? 'Simulasi tanpa transfer dana.'
      : reason + '. Saldo yang ditahan akan dikembalikan.';
    Alert.alert(
      approve ? 'Setujui penarikan?' : 'Tolak penarikan?',
      `#${reference} · ${formatRupiah(item.amount)}\n${item.target}\n\n${effect}\nKeputusan ini tidak dapat diubah.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: approve ? 'Setujui' : 'Tolak',
          style: approve ? 'default' : 'destructive',
          onPress: async () => {
            const state = useAppStore.getState();
            if (locked.current || state.user?.authId !== owner || state.user?.role !== 'admin') return;
            locked.current = true;
            setBusy(true);
            try {
              if (!await review(item.id, approve, approve ? undefined : reason)) {
                Alert.alert('Keputusan belum terkonfirmasi', 'Periksa kembali status pengajuan.');
              }
            } finally {
              locked.current = false;
              setBusy(false);
            }
          },
        },
      ],
    );
  }

  return (
    <Card className="gap-2">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text className="text-lg font-black tabular-nums text-slate-900 dark:text-white">{formatRupiah(item.amount)}</Text>
        <Badge {...statuses[item.status]} />
      </View>
      <Text className="font-semibold text-slate-800 dark:text-slate-200">{item.target}</Text>
      <Text className="text-xs text-slate-600 dark:text-slate-400">#{reference} · {dateTime(item.createdAt)}</Text>
      {item.status !== 'pending' ? (
        <View className="gap-1 border-t border-slate-200 pt-2 dark:border-slate-700">
          {!!item.reviewedAt && (
            <Text className="text-xs text-slate-600 dark:text-slate-400">Diproses {dateTime(item.reviewedAt)}</Text>
          )}
          {item.status === 'rejected' && (
            <Text className="text-sm text-slate-700 dark:text-slate-300">
              {item.reason ? item.reason + '. ' : ''}Saldo dikembalikan.
            </Text>
          )}
        </View>
      ) : busy ? <Text className="font-bold text-slate-900 dark:text-white">Memproses…</Text> : rejecting ? (
        <View className="mt-2 gap-1">
          <Text className="font-bold text-slate-900 dark:text-white">Alasan penolakan</Text>
          {reasons.map(value => (
            <Pressable key={value} accessibilityRole="radio" accessibilityState={{ checked: reason === value }}
              onPress={() => setReason(value)} className="min-h-11 flex-row items-center gap-2">
              <View className={`h-5 w-5 items-center justify-center rounded-full border ${reason === value
                ? 'border-lime-600 bg-primary' : 'border-slate-400'}`}>
                {reason === value && <View className="h-2 w-2 rounded-full bg-slate-950" />}
              </View>
              <Text className="flex-1 text-slate-800 dark:text-slate-200">{value}</Text>
            </Pressable>
          ))}
          <Button title="Tinjau penolakan" variant="danger" disabled={!reason} onPress={() => confirm(false)} />
          <Button title="Batal" variant="outline" onPress={() => { setRejecting(false); setReason(''); }} />
        </View>
      ) : (
        <View className="mt-2 flex-row flex-wrap gap-3">
          <Button title="Setujui" className="min-w-28 flex-1" onPress={() => confirm(true)} />
          <Button title="Tolak" variant="outline" className="min-w-28 flex-1" onPress={() => setRejecting(true)} />
        </View>
      )}
    </Card>
  );
}

export default function WithdrawalsScreen() {
  const wallets = useAppStore(s => s.wallets);
  const remote = useAppStore(s => s.user?.authId ? s.withdrawalRequests : undefined);
  const sync = useAppStore(s => s.walletSync);
  if (remote && sync !== 'ready') return (
    <View className="flex-1 justify-center gap-3 bg-slate-50 px-5 dark:bg-slate-950">
      <Text className="text-center text-slate-900 dark:text-white">{sync === 'failed' ? 'Antrean belum dapat dimuat.' : 'Memuat antrean…'}</Text>
      {sync === 'failed' && <Button title="Coba lagi" onPress={() => void refreshWallet()} />}
    </View>
  );
  const withdrawals = remote ?? withdrawalQueue(wallets);
  return <WithdrawalList withdrawals={withdrawals} />;
}

function WithdrawalList({ withdrawals }: { withdrawals: Withdrawal[] }) {
  const [filter, setFilter] = useState<typeof filters[number]>('Menunggu');
  const pending = withdrawals.filter(item => item.status === 'pending');
  const waiting = filter === 'Menunggu';
  const items = waiting
    ? pending.sort((a, b) => a.createdAt - b.createdAt)
    : withdrawals.filter(item => item.status !== 'pending')
      .sort((a, b) => (b.reviewedAt ?? b.createdAt) - (a.reviewedAt ?? a.createdAt));

  return (
    <FlatList className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-3 px-5 pb-12 pt-6"
      data={items} renderItem={({ item }) => <WithdrawalCard item={item} />}
      ListHeaderComponent={
        <View className="gap-3">
          <Text className="text-2xl font-black text-slate-900 dark:text-white">Penarikan saldo</Text>
          <View className="gap-1 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-4">
            <Text className="font-semibold text-slate-600 dark:text-slate-300">{pending.length} pengajuan menunggu</Text>
            <Text className="text-2xl font-black tabular-nums text-lime-800 dark:text-primary">
              {formatRupiah(pending.reduce((sum, item) => sum + item.amount, 0))}
            </Text>
            <Text className="mt-1 text-sm text-slate-600 dark:text-slate-300">Simulasi tanpa transfer dana.</Text>
          </View>
          <View className="flex-row gap-2">
            {filters.map(label => (
              <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: label === filter }}
                className="min-h-11 justify-center" onPress={() => setFilter(label)}>
                <Text className={`rounded-full px-4 py-2 text-sm font-bold ${label === filter
                  ? 'bg-primary text-slate-950' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      }
      ListEmptyComponent={
        <Text accessibilityLiveRegion="polite" className="py-8 text-center text-slate-600 dark:text-slate-300">
          {waiting ? 'Tidak ada pengajuan tertunda.' : 'Belum ada pengajuan yang diproses.'}
        </Text>
      } />
  );
}
