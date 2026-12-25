import { useState } from 'react';
import { Alert, Modal, Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function WalletWithdrawModal({ visible, onClose, onSuccess }: Props) {
  const [amount, setAmount] = useState('');
  const [targetAccount, setTargetAccount] = useState('');
  const balance = useAppStore((s) => s.balance);
  const withdrawBalance = useAppStore((s) => s.withdrawBalance);

  const nominal = Number(amount.replace(/\D/g, ''));

  const handleConfirm = () => {
    if (!nominal || nominal <= 0) {
      Alert.alert('Nominal tidak valid', 'Masukkan nominal penarikan yang benar.');
      return;
    }
    if (!targetAccount.trim()) {
      Alert.alert('Rekening tujuan kosong', 'Masukkan rekening tujuan penarikan.');
      return;
    }
    if (nominal > balance) {
      Alert.alert('Saldo tidak mencukupi', `Saldo Anda saat ini ${formatRupiah(balance)}.`);
      return;
    }
    const ok = withdrawBalance(nominal, targetAccount.trim(), 'Tarik saldo ke rekening tujuan');
    if (!ok) return;
    setAmount('');
    setTargetAccount('');
    onClose();
    onSuccess?.();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable onPress={onClose} className="flex-1 justify-end bg-black/40 dark:bg-black/60">
        <Pressable onPress={() => {}} className="rounded-t-3xl bg-white px-5 pb-8 pt-6 shadow-xl dark:bg-slate-900">
          <View className="items-center">
            <View className="h-1.5 w-12 rounded-full bg-slate-200 dark:bg-slate-700" />
          </View>
          <Text className="mt-4 text-xl font-black text-slate-900 dark:text-white">Tarik Saldo</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-400">Masukkan nominal dan rekening tujuan.</Text>

          <View className="mt-5 gap-2">
            <Input
              label="Nominal (Rp)"
              value={amount}
              onChangeText={setAmount}
              placeholder="Masukkan nominal"
              keyboardType="number-pad"
            />
            <Input
              label="Rekening tujuan (bank & nomor rekening)"
              value={targetAccount}
              onChangeText={setTargetAccount}
              placeholder="Contoh: BNI 1234567890 a.n. Budi"
            />
          </View>

          <View className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Saldo tersedia: <Text className="font-bold">{formatRupiah(balance)}</Text>
          </View>

          <View className="mt-6 flex-row gap-3">
            <Button title="Batal" variant="outline" className="flex-1" onPress={onClose} />
            <Button title="Konfirmasi Tarik" className="flex-1" onPress={handleConfirm} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
