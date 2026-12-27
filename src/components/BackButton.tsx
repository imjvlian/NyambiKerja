import { Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';

export default function BackButton({ className }: { className?: string }) {
  const router = useRouter();
  const theme = useAppStore((s) => s.theme);
  const iconColor = theme === 'dark' ? '#94A3B8' : '#475569';

  return (
    <Pressable
      onPress={() => router.back()}
      accessibilityLabel="Kembali"
      className={className ?? 'p-2'}
    >
      <Ionicons name="arrow-back" size={20} color={iconColor} />
    </Pressable>
  );
}
