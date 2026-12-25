import { View, Text, SafeAreaView, StatusBar, ScrollView, Switch } from 'react-native';
import { useThemeStore } from '../store/themeStore';
import { Card } from '../components/ui/Card';
import { Link } from 'expo-router';

export default function SettingsScreen() {
  const { mode, setMode, isDark } = useThemeStore((state) => ({
    mode: state.mode,
    setMode: state.setMode,
    isDark: state.isDark,
  }));

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-4 pb-16">
        <View className="mb-6">
          <Text className="text-3xl font-black text-slate-900 dark:text-white mb-1">
            Pengaturan
          </Text>
          <Text className="text-sm text-slate-500 dark:text-slate-400">
            Kelola preferensi aplikasi
          </Text>
        </View>

        <Card className="mb-4 p-4 flex-row justify-between items-center">
          <View className="flex-1">
            <Text className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
              Tema Aplikasi
            </Text>
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              Pilih tampilan gelap atau terang
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={() => setMode(isDark ? 'light' : 'dark')}
            trackColor={{ false: '#E2E8F0', true: '#D4FF00' }}
            thumbColor={isDark ? '#0F172A' : '#D4FF00'}
            ios_backgroundColor="#334155"
          />
        </Card>

        <Card className="mb-2 p-4 flex-row justify-between items-center">
          <Text className="text-lg font-semibold text-slate-900 dark:text-white">Notifikasi</Text>
          <Switch value={true} onValueChange={() => {}} />
        </Card>

        <Card className="mb-2 p-4 flex-row justify-between items-center">
          <Link href="/login">
            <TouchableOpacitySettings label="Keluar" isDark={isDark} />
          </Link>
        </Card>

        <View className="h-[80px]" />
      </ScrollView>
    </SafeAreaView>
  );
}

import { TouchableOpacity } from 'react-native';

function TouchableOpacitySettings({ label, isDark }: { label: string; isDark: boolean }) {
  return (
    <TouchableOpacity
      className={`flex-row justify-between items-center p-4 rounded-xl border ${isDark ? 'border-slate-700 dark:bg-slate-800' : 'border-slate-200 bg-white'}`}
      activeOpacity={0.7}
    >
      <Text className={`text-lg font-semibold ${isDark ? 'text-red-400' : 'text-red-600'}`}>{label}</Text>
      <Text className="text-lg text-slate-400">›</Text>
    </TouchableOpacity>
  );
}

