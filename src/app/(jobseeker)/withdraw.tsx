import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

const METHODS = ['Bank BCA', 'Bank BRI', 'DANA', 'OVO', 'GoPay'];

export default function WithdrawScreen() {
  const router = useRouter();
  const balance = useAppStore((s) => s.balance);
  const [method, setMethod] = useState(METHODS[0]);
  const [amount, setAmount] = useState('');

  const submit = () => {
    const value = Number(amount.replace(/[^0-9]/g, ''));
    if (!value || value <= 0) {
      Alert.alert('Nominal kosong', 'Isi nominal penarikan dulu ya.');
      return;
    }
    if (value > balance) {
      Alert.alert('Saldo kurang', `Saldo kamu ${formatRupiah(balance)}, nominal melebihi saldo.`);
      return;
    }
    Alert.alert('Pengajuan terkirim (demo)', `${formatRupiah(value)} ke ${method} akan diproses admin. Di versi produksi, penarikan manual diverifikasi lalu ditransfer.`, [
      { text: 'Kembali ke dompet', onPress: () => router.back() },
    ]);
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-white dark:bg-slate-900">
      <ScrollView contentContainerClassName="px-5 pb-10 pt-6" keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()}>
          <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
        </Pressable>
        <Text className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Tarik saldo</Text>
        <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Saldo tersedia: {formatRupiah(balance)} · Minimal Rp10.000 (demo)</Text>

        <Text className="mb-2 mt-6 text-sm font-semibold text-slate-600 dark:text-slate-300">Metode penarikan</Text>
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

        <View className="mt-5">
          <Input label="Nominal (Rp)" value={amount} onChangeText={setAmount} placeholder="50000" keyboardType="numeric" />
        </View>

        <Button title="Ajukan penarikan" className="mt-6" onPress={submit} />
        <Text className="mt-3 text-center text-xs text-slate-400">Pengajuan manual: admin memeriksa, lalu transfer manual. Gateway otomatis menyusul.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
