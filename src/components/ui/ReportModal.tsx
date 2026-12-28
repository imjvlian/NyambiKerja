import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const REASONS = [
  'Penipuan atau informasi menyesatkan',
  'Konten tidak pantas',
  'Imbalan atau gaji tidak sesuai',
  'Spam',
  'Lainnya',
];

interface Props {
  visible: boolean;
  targetTitle: string;
  onClose: () => void;
  onSubmit: (reason: string, description: string) => Promise<boolean>;
}

export function ReportModal({ visible, targetTitle, onClose, onSubmit }: Props) {
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [description, setDescription] = useState('');

  const close = () => {
    setReason(REASONS[0]);
    setDescription('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <Pressable onPress={close} className="flex-1 justify-end bg-black/50">
        <Pressable onPress={() => {}} className="rounded-t-3xl bg-white px-5 pb-8 pt-5 dark:bg-slate-900">
          <View className="items-center">
            <View className="h-1.5 w-12 rounded-full bg-slate-200 dark:bg-slate-700" />
          </View>
          <Text className="mt-4 text-xl font-black text-slate-900 dark:text-white">Laporkan Konten</Text>
          <Text className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-300">
            Laporkan {targetTitle}. Laporan akan ditinjau oleh tim moderasi platform.
          </Text>

          <View className="mt-4 gap-2">
            {REASONS.map((r) => {
              const active = reason === r;
              return (
                <Pressable
                  key={r}
                  onPress={() => setReason(r)}
                  className={`flex-row items-center gap-3 rounded-xl border px-4 py-3 ${
                    active ? 'border-primary-600 bg-primary/15 dark:border-primary' : 'border-slate-200 dark:border-slate-700'
                  }`}>
                  <View className={`h-5 w-5 items-center justify-center rounded-full border-2 ${active ? 'border-primary-600 dark:border-primary' : 'border-slate-300 dark:border-slate-600'}`}>
                    {active ? <View className="h-2.5 w-2.5 rounded-full bg-primary-600 dark:bg-primary" /> : null}
                  </View>
                  <Text className="flex-1 text-sm font-semibold text-slate-800 dark:text-slate-100">{r}</Text>
                </Pressable>
              );
            })}
          </View>

          <View className="mt-4">
            <Input label="Keterangan tambahan (opsional)" value={description} onChangeText={setDescription} placeholder="Jelaskan secara singkat..." multiline numberOfLines={3} />
          </View>

          <View className="mt-5 flex-row gap-3">
            <Button title="Batal" variant="outline" className="flex-1" onPress={close} />
            <Button
              title="Kirim Laporan"
              variant="danger"
              className="flex-1"
              disabled={busy}
              onPress={async () => {
                setBusy(true);
                try {
                  if (await onSubmit(reason, description.trim())) close();
                } finally { setBusy(false); }
              }}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
