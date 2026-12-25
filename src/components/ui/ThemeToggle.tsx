import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';
import { useAppStore } from '@/store/useAppStore';

export function ThemeToggle() {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const isDark = theme === 'dark';
  return (
    <Pressable
      onPress={toggleTheme}
      accessibilityLabel="Ganti tema"
      className="h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
      <Ionicons name={isDark ? 'sunny' : 'moon'} size={20} color={isDark ? '#D4FF00' : '#0F172A'} />
    </Pressable>
  );
}
