import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface Props {
  visible: boolean;
  title: string;
  subtitle: string;
  onClose: () => void;
  onSubmit: (stars: number, comment: string) => void;
}

export function RatingModal({ visible, title, subtitle, onClose, onSubmit }: Props) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');

  const close = () => {
    setStars(0);
    setComment('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <Pressable onPress={close} className="flex-1 justify-end bg-black/50">
        <Pressable onPress={() => {}} className="rounded-t-3xl bg-white px-5 pb-8 pt-5 dark:bg-slate-900">
          <View className="items-center">
            <View className="h-1.5 w-12 rounded-full bg-slate-200 dark:bg-slate-700" />
          </View>
          <Text className="mt-4 text-xl font-black text-slate-900 dark:text-white">{title}</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">{subtitle}</Text>

          <View className="mt-5 flex-row justify-center gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} onPress={() => setStars(n)} accessibilityLabel={`Beri ${n} bintang`} className="p-1">
                <Ionicons name={n <= stars ? 'star' : 'star-outline'} size={36} color="#F59E0B" />
              </Pressable>
            ))}
          </View>
          <Text className="mt-1 text-center text-sm font-semibold text-slate-500 dark:text-slate-300">
            {stars === 0 ? 'Ketuk bintang untuk menilai' : `${stars}/5 — ${stars >= 4 ? 'Sangat baik' : stars === 3 ? 'Cukup baik' : 'Perlu perbaikan'}`}
          </Text>

          <View className="mt-4">
            <Input label="Komentar (opsional)" value={comment} onChangeText={setComment} placeholder="Tuliskan pengalaman Anda..." multiline numberOfLines={3} />
          </View>

          <View className="mt-5 flex-row gap-3">
            <Button title="Batal" variant="outline" className="flex-1" onPress={close} />
            <Button
              title="Kirim penilaian"
              className="flex-1"
              disabled={stars === 0}
              onPress={() => {
                onSubmit(stars, comment.trim());
                close();
              }}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
