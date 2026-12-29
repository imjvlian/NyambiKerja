import { useAccentColor } from '@/hooks/useAccentColor';
import { Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function BackButton({ className }: { className?: string }) {
  const router = useRouter();
  const iconColor = useAccentColor();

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
