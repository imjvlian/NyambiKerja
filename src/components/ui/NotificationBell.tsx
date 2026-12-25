import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';

interface Props {
  count: number;
  onPress: () => void;
}

export function NotificationBell({ count, onPress }: Props) {
  const theme = useAppStore((s) => s.theme);
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={count > 0 ? `Notifikasi, ${count} baru` : 'Notifikasi'}
      className="relative h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-slate-900">
      <Ionicons name="notifications-outline" size={20} color={theme === 'dark' ? '#D4FF00' : '#0F172A'} />
      {count > 0 ? (
        <View className="absolute -right-1 -top-1 h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1">
          <Text className="text-[10px] font-black text-white">{count > 9 ? '9+' : count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}
