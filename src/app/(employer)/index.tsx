import { View, Text, SafeAreaView, StatusBar, ScrollView, TouchableOpacity } from 'react-native';
import { useIsDark } from '../../store/themeStore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Link } from 'expo-router';

export default function EmployerHome() {
  const isDark = useIsDark();

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-4 pb-16">
        <View className="mb-6">
          <Text className="text-3xl font-black text-slate-900 dark:text-white mb-1">
            Halo, Pemberi Kerja
          </Text>
          <Text className="text-sm text-slate-500 dark:text-slate-400">
            Kelola lowongan dan task sampingan
          </Text>
        </View>

        <View className="flex-row gap-2.5 mb-6">
          <Card className="flex-1 p-4 flex-row items-center gap-3" style={{ borderColor: '#2563EB33' }}>
            <View className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex-row items-center justify-center">
              <Text className="text-lg">●</Text>
            </View>
            <View>
              <Text className="text-2xl font-black text-slate-900 dark:text-white">3</Text>
              <Text className="text-[10px] text-slate-400">Lowongan Aktif</Text>
            </View>
          </Card>
          <Card className="flex-1 p-4 flex-row items-center gap-3" style={{ borderColor: '#15803d33' }}>
            <View className="w-9 h-9 rounded-lg bg-green-100 dark:bg-green-900/20 flex-row items-center justify-center">
              <Text className="text-lg">●</Text>
            </View>
            <View>
              <Text className="text-2xl font-black text-slate-900 dark:text-white">12</Text>
              <Text className="text-[10px] text-slate-400">Pelamar Baru</Text>
            </View>
          </Card>
          <Card className="flex-1 p-4 flex-row items-center gap-3" style={{ borderColor: '#7c3aed33' }}>
            <View className="w-9 h-9 rounded-lg bg-purple-100 dark:bg-purple-900/20 flex-row items-center justify-center">
              <Text className="text-lg">●</Text>
            </View>
            <View>
              <Text className="text-2xl font-black text-slate-900 dark:text-white">45</Text>
              <Text className="text-[10px] text-slate-400">Task Selesai</Text>
            </View>
          </Card>
        </View>

        <View className="gap-3 mb-6">
          <Button title="Buat Lowongan Baru" onPress={() => {}} className="w-full bg-lime-500" />
          <Button
            title="Buat Task Sampingan"
            onPress={() => {}}
            variant="outline"
            className="w-full border-lime-500"
          />
        </View>

        <View className="items-center py-10">
          <Text className="text-lg font-bold text-slate-900 dark:text-white mb-2">
            Belum ada lowongan aktif
          </Text>
          <Text className="text-sm text-slate-500 dark:text-slate-400 text-center mb-4">
            Mulai dengan membuat lowongan pertama Anda
          </Text>
          <Button title="Buat Lowongan" onPress={() => {}} className="w-3/4 bg-lime-500" />
        </View>

        <View className="h-[80px]" />
      </ScrollView>
    </SafeAreaView>
  );
}

