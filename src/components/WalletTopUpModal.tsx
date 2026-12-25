import { useState } from 'react';
import { Alert, Modal, Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAppStore } from '@/store/useAppStore';

type PaymentMethod = 'QRIS' | 'Virtual Account' | 'E-Wallet';

const METHOD_LABELS: Record<PaymentMethod, string> = {
  QRIS: 'QRIS',
  'Virtual Account': 'Virtual Account',
  'E-Wallet': 'E-Wallet',
};

interface Props {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function WalletTopUpModal({ visible, onClose, onSuccess }: Props) {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('QRIS');
  const topUpBalance = useAppStore((s) => s.topUpBalance);

  const nominal = Number(amount.replace(/\D/g, ''));

  const handleConfirm = () => {
    if (!nominal || nominal <= 0) {
      Alert.alert('Nominal tidak valid', 'Masukkan nominal top-up yang benar.');
      return;
    }
    const ok = topUpBalance(nominal, method, `Top-up saldo dompet via ${METHOD_LABELS[method]}`);
    if (!ok) return;
    setAmount('');
    setMethod('QRIS');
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
          <Text className="mt-4 text-xl font-black text-slate-900 dark:text-white">Top-up Saldo</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-400">Pilih nominal dan metode pembayaran.</Text>

          <View className="mt-5 gap-2">
            <Input
              label="Nominal (Rp)"
              value={amount}
              onChangeText={setAmount}
              placeholder="Masukkan nominal"
              keyboardType="number-pad"
            />
          </View>

          <Text className="mt-5 mb-2 text-sm font-semibold text-slate-600 dark:text-slate-300">Metode pembayaran</Text>
          <View className="flex-row gap-2">
            {Object.keys(METHOD_LABELS).map((key) => {
              const m = key as PaymentMethod;
              const selected = method === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => setMethod(m)}
                  accessibilityLabel={METHOD_LABELS[m]}
                  className={`flex-1 items-center justify-center rounded-xl border-2 px-4 py-3 ${selected ? 'bg-primary text-slate-950 font-semibold' : 'border-primary-600 bg-transparent text-primary-600 dark:text-primary text-sm'}`}
                >
                  {METHOD_LABELS[m]}
                </Pressable>
              );
            })}
          </View>

          <View className="mt-6 flex-row gap-3">
            <Button title="Batal" variant="outline" className="flex-1" onPress={onClose} />
            <Button title="Konfirmasi Top-up" className="flex-1" onPress={handleConfirm} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
