import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { openThread } from '@/hooks/useChats';
import type { Topic } from '@/utils/chats';

export function ChatLink({ topic, label }: { topic: Topic; label: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityHint="Buka percakapan simulasi di perangkat ini"
      className="min-h-12 flex-row items-center justify-center gap-2 rounded-xl bg-lime-100 px-3 py-2 active:opacity-70 dark:bg-primary/10"
      onPress={() => {
        const id = openThread(topic);
        if (id) router.push({ pathname: '/conversation/[id]', params: { id } });
      }}>
      <Ionicons name="chatbubble-ellipses-outline" size={18} color="#65a30d" />
      <Text className="shrink font-bold text-lime-900 dark:text-primary">{label}</Text>
    </Pressable>
  );
}
