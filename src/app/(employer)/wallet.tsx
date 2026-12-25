import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { WalletTopUpModal } from '@/components/WalletTopUpModal';
import { WalletWithdrawModal } from '@/components/WalletWithdrawModal';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

export default function EmployerWalletScreen() {
  const router = useRouter();
  const balance = useAppStore((s) => s.balance);
  const transactions = useAppStore((s) => s.transactions);
  const [topUpVisible, setTopUpVisible] = useState(false);
  const [withdrawVisible, setWithdrawVisible] = useState(false);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Pressable onPress={() => router.back()}>
        <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
      </Pressable>

      <Text className="mt-8 text-2xl font-black text-slate-900 dark:text-white">Dompet Perusahaan</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-400">Saldo untuk top-up dan pembayaran boost lowongan pekerjaan.</Text>

      <Card className="mt-5 items-center bg-slate-900 dark:border-slate-700 dark:bg-slate-800">
        <Text className="text-xs font-semibold uppercase text-slate-400">Saldo tersedia</Text>
        <Text className="mt-2 text-4xl font-black text-white">{formatRupiah(balance)}</Text>
      </Card>

      <View className="mt-4 gap-2">
        <Button title="Top-up Saldo" className="flex-1" onPress={() => setTopUpVisible(true)} />
        <Button title="Tarik Saldo" variant="outline" className="flex-1" onPress={() => setWithdrawVisible(true)} />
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
        onSuccess={() => Alert.alert('Top-up berhasil', 'Saldo perusahaan telah bertambah dan siap digunakan untuk boost.')}
      />
      <WalletWithdrawModal
        visible={withdrawVisible}
        onClose={() => setWithdrawVisible(false)}
        onSuccess={() => Alert.alert('Penarikan berhasil', 'Saldo telah ditarik dan akan disalurkan ke rekening tujuan.')}
      />
    </ScrollView>
  );
}
