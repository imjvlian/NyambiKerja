import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';

const AMOUNTS = [100000, 500000, 1000000, 5000000];
const METHODS = ['QRIS', 'Virtual Account', 'E-wallet'];

export default function TopupScreen() {
  const router = useRouter();
  const [amount, setAmount] = useState(500000);
  const [method, setMethod] = useState(METHODS[0]);

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-900" contentContainerClassName="px-5 pb-10 pt-6">
      <Pressable onPress={() => router.back()}>
        <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
      </Pressable>
      <Text className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Top up saldo</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Saldo dipakai membayar task sampingan & gaji. Pembayaran asli menyusul via Midtrans/Xendit.</Text>

      <Text className="mb-2 mt-6 text-sm font-semibold text-slate-600 dark:text-slate-300">Pilih nominal</Text>
      <View className="flex-row flex-wrap gap-2">
        {AMOUNTS.map((a) => {
          const active = amount === a;
          return (
            <Pressable key={a} onPress={() => setAmount(a)} className={`rounded-xl px-4 py-3 ${active ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}>
              <Text className={`font-bold ${active ? 'text-slate-950' : 'text-slate-700 dark:text-slate-200'}`}>Rp{a.toLocaleString('id-ID')}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text className="mb-2 mt-6 text-sm font-semibold text-slate-600 dark:text-slate-300">Metode</Text>
      <View className="flex-row flex-wrap gap-2">
        {METHODS.map((m) => {
          const active = method === m;
          return (
            <Pressable key={m} onPress={() => setMethod(m)} className={`rounded-full px-3.5 py-2 ${active ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}>
              <Text className={`text-sm font-bold ${active ? 'text-slate-950' : 'text-slate-600 dark:text-slate-200'}`}>{m}</Text>
            </Pressable>
          );
        })}
      </View>

      <Button
        title={`Top up ${method}`}
        className="mt-7"
        onPress={() => Alert.alert('Top up (demo)', `Rp${amount.toLocaleString('id-ID')} via ${method} belum diproses — pembayaran asli di tahap backend.`, [
          { text: 'Kembali ke dompet', onPress: () => router.back() },
        ])}
      />
    </ScrollView>
  );
}
