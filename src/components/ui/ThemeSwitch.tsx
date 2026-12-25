import { Pressable, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';

export function ThemeSwitch() {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const isDark = theme === 'dark';

  return (
    <Pressable
      onPress={toggleTheme}
      accessibilityRole="switch"
      accessibilityState={{ checked: isDark }}
      accessibilityLabel="Ganti tema aplikasi"
      className={`h-7 w-12 justify-center rounded-full px-0.5 ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`}>
      <View
        className={`h-6 w-6 rounded-full shadow-sm ${isDark ? 'self-end bg-primary' : 'self-start bg-white'}`}
      />
    </Pressable>
  );
}
