import { Alert, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

export default function EmployerWalletScreen() {
  const router = useRouter();
  const balance = useAppStore((s) => s.balance);
  const transactions = useAppStore((s) => s.transactions);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Dompet perusahaan</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Saldo untuk membayar pekerjaan sampingan dan gaji.</Text>

      <Card className="mt-5 items-center bg-slate-900 dark:border-slate-700 dark:bg-slate-800">
        <Text className="text-xs font-semibold uppercase text-slate-400">Saldo tersedia</Text>
        <Text className="mt-2 text-4xl font-black text-white">{formatRupiah(balance)}</Text>
      </Card>

      <View className="mt-4 gap-3">
        <Button title="Isi saldo" onPress={() => router.push('/(employer)/topup')} />
        <Button title="Transfer Imbalan" variant="outline" onPress={() => Alert.alert('Transfer Imbalan', 'Imbalan akan dicairkan secara otomatis setelah bukti tugas disetujui.')} />
      </View>

      <Text className="mb-3 mt-7 text-lg font-black text-slate-900 dark:text-white">Riwayat transaksi</Text>
      <View className="gap-3">
        {transactions.map((tx) => (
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
        ))}
      </View>
    </ScrollView>
  );
}
