import { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { Card } from '@/components/ui/Card';
import { WalletTopUpModal } from '@/components/WalletTopUpModal';
import { WalletWithdrawModal } from '@/components/WalletWithdrawModal';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

export default function WalletScreen() {
  const balance = useAppStore((s) => s.balance);
  const transactions = useAppStore((s) => s.transactions);
  const [topUpVisible, setTopUpVisible] = useState(false);
  const [withdrawVisible, setWithdrawVisible] = useState(false);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <ScreenHeading title="Dompet saya" />

      <View className="mt-3 items-center rounded-2xl bg-slate-900 px-4 py-5">
        <Text className="text-xs font-semibold uppercase text-slate-400">Saldo tersedia</Text>
        <Text className="mt-2 text-3xl font-black text-white">{formatRupiah(balance)}</Text>
      </View>

      <View className="mt-4 flex-row gap-2">
        <Button title="Isi saldo" className="flex-1" onPress={() => setTopUpVisible(true)} />
        <Button title="Tarik saldo" variant="outline" className="flex-1" onPress={() => setWithdrawVisible(true)} />
      </View>

      <Text className="mb-3 mt-7 text-lg font-black text-slate-900 dark:text-white">Riwayat transaksi</Text>
      <View className="gap-3">
        {transactions.length === 0 ? (
          <Text className="text-sm text-slate-500 dark:text-slate-400">Belum ada transaksi.</Text>
        ) : (
          transactions.map((tx) => (
            <Card key={tx.id}>
              <View className="flex-row items-center justify-between gap-3">
                <View className="flex-1">
                  <Text className="font-semibold text-slate-900 dark:text-white">{tx.description}</Text>
                  <Text className="mt-1 text-xs text-slate-400">{tx.date}</Text>
                </View>
                <Text className={`font-black ${tx.kind === 'credit' ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
                  {tx.kind === 'credit' ? '+' : '-'}{formatRupiah(tx.amount)}
                </Text>
              </View>
            </Card>
          ))
        )}
      </View>

      <WalletTopUpModal
        visible={topUpVisible}
        onClose={() => setTopUpVisible(false)}
        onSuccess={() => Alert.alert('Top-up berhasil', 'Saldo dompet telah bertambah.')}
      />
      <WalletWithdrawModal
        visible={withdrawVisible}
        onClose={() => setWithdrawVisible(false)}
        onSuccess={() => Alert.alert('Penarikan berhasil', 'Saldo telah ditarik dan akan disalurkan ke rekening tujuan.')}
      />
    </ScrollView>
  );
}
