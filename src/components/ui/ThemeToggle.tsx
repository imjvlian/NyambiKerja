import { View, Text, TouchableOpacity } from 'react-native';
import { useThemeStore } from '../../store/themeStore';

export function ThemeToggle() {
  const { mode, toggleTheme, isDark } = useThemeStore((state) => ({
    mode: state.mode,
    toggleTheme: state.toggleTheme,
    isDark: state.isDark,
  }));

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      className="flex-row items-center gap-2.5"
      activeOpacity={0.7}
    >
      <View className="w-11 h-6 rounded-full bg-slate-700 dark:bg-slate-600 justify-center p-0.5">
        <View
          className={[
            'w-5 h-5 rounded-full bg-lime-500',
            isDark ? 'self-end' : 'self-start',
          ].filter(Boolean).join(' ')}
        />
      </View>
      <Text className="text-sm font-semibold">{isDark ? 'Gelap' : 'Terang'}</Text>
    </TouchableOpacity>
  );
}
