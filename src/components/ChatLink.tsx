import { useAppStore } from '@/store/useAppStore';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Alert, Pressable, Text } from 'react-native';
import { openThread } from '@/hooks/useChats';
import type { Topic } from '@/utils/chats';

export function ChatLink({ topic, label, onConfirm }: { topic: Topic; label: string; onConfirm?: () => void }) {
  const connected = useAppStore(s => !!s.user?.authId);
  async function open() {
    try {
      onConfirm?.();
      const id = await openThread(topic);
      if (id) router.push({ pathname: '/conversation/[id]', params: { id } });
    } catch {
      Alert.alert('Percakapan belum dapat dibuka', 'Periksa koneksi dan akses Anda.');
    }
  }
  return (
    <Pressable accessibilityRole="button" accessibilityHint="Buka percakapan"
      className="min-h-12 flex-row items-center justify-center gap-2 rounded-xl bg-lime-100 px-3 py-2 active:opacity-70 dark:bg-primary/10"
      onPress={() => {
        if (connected && (topic.kind === 'job' || topic.kind === 'freelancer')) {
          Alert.alert('Buka percakapan?', topic.kind === 'job' ? 'Nama tampilan Anda akan terlihat oleh perusahaan.'
            : 'Nama tampilan perusahaan Anda akan terlihat oleh freelancer.', [
            { text: 'Batal' }, { text: 'Buka', onPress: open },
          ]);
        } else void open();
      }}>
      <Ionicons name="chatbubble-ellipses-outline" size={18} color="#65a30d" />
      <Text className="shrink font-bold text-lime-900 dark:text-primary">{label}</Text>
    </Pressable>
  );
}
