import { useAccentColor } from '@/hooks/useAccentColor';
import { Pressable } from 'react-native';
import { goBack } from '@/lib/goBack';
import { Ionicons } from '@expo/vector-icons';

export default function BackButton({ className }: { className?: string }) {
  const iconColor = useAccentColor();

  return (
    <Pressable
      onPress={goBack}
      accessibilityRole="button"
      hitSlop={6}
      accessibilityLabel="Kembali"
      className={className ?? 'p-2'}
    >
      <Ionicons name="arrow-back" size={20} color={iconColor} />
    </Pressable>
  );
}
