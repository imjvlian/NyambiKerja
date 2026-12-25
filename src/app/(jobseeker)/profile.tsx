import { View, Text, SafeAreaView, StatusBar, ScrollView, TouchableOpacity } from 'react-native';
import { useIsDark } from '../../store/themeStore';
import { Card } from '../../components/ui/Card';
import { Link } from 'expo-router';

export default function ProfileScreen() {
  const isDark = useIsDark();

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-4 pb-16">
        <View className="items-center mb-6">
          <View className="w-20 h-20 rounded-full bg-lime-500 mb-3" />
          <Text className="text-xl font-bold text-slate-900 dark:text-white">Pengguna Demo</Text>
          <Text className="text-sm text-slate-500 dark:text-slate-400 mb-0.5">user@example.com</Text>
          <Text className="text-sm font-semibold text-blue-600 dark:text-blue-400">Pencari Kerja</Text>
        </View>

        <View className="flex-row gap-3 mb-6">
          <Card className="flex-1 p-4 items-center">
            <Text className="text-[10px] text-slate-400 mb-1.5">Saldo</Text>
            <Text className="text-xl font-black text-slate-900 dark:text-white">Rp0</Text>
          </Card>
          <Card className="flex-1 p-4 items-center">
            <Text className="text-[10px] text-slate-400 mb-1.5">Lamaran</Text>
            <Text className="text-xl font-black text-slate-900 dark:text-white">0</Text>
          </Card>
          <Card className="flex-1 p-4 items-center">
            <Text className="text-[10px] text-slate-400 mb-1.5">Selesai</Text>
            <Text className="text-xl font-black text-slate-900 dark:text-white">0</Text>
          </Card>
        </View>

        <View className="mb-6">
          <Link href="/settings">
            <TouchableOpacity
              className="flex-row justify-between items-center p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              activeOpacity={0.7}
            >
              <Text className="text-lg font-semibold text-slate-900 dark:text-white">Pengaturan</Text>
              <Text className="text-lg text-slate-400">›</Text>
            </TouchableOpacity>
          </Link>
        </View>

        <View className="h-[80px]" />
      </ScrollView>
    </SafeAreaView>
  );
}

