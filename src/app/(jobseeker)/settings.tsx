import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SwitchToggle } from '@/components/ui/SwitchToggle';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { useAppStore } from '@/store/useAppStore';
import { sendAnnouncementNotification } from '@/utils/notifications';

export default function SettingsScreen() {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const logout = useAppStore((s) => s.logout);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <ScreenHeading title="Pengaturan" />

      <View className="mt-5 gap-3">
        <Card>
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1">
              <Text className="font-bold text-slate-900 dark:text-white">Tema aplikasi</Text>
              <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">Saat ini: {theme === 'dark' ? 'Gelap' : 'Terang'}</Text>
            </View>
            <SwitchToggle value={theme === 'dark'} onValueChange={(v) => setTheme(v ? 'dark' : 'light')} accessibilityLabel="Tema aplikasi" />
          </View>
          <View className="my-4 h-px bg-slate-200 dark:bg-slate-700" />
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1">
              <Text className="font-bold text-slate-900 dark:text-white">Notifikasi push</Text>
              <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">Kabar lamaran dan tugas baru</Text>
            </View>
            <SwitchToggle value={pushEnabled} onValueChange={setPushEnabled} accessibilityLabel="Notifikasi push" />
          </View>
          <View className="my-4 h-px bg-slate-200 dark:bg-slate-700" />
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1">
              <Text className="font-bold text-slate-900 dark:text-white">Notifikasi email</Text>
              <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">Ringkasan mingguan ke email</Text>
            </View>
            <SwitchToggle value={emailEnabled} onValueChange={setEmailEnabled} accessibilityLabel="Notifikasi email" />
          </View>
        </Card>

        <Card>
          <Text className="font-bold text-slate-900 dark:text-white">Tentang Nyambi Kerja</Text>
          <Text className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-300">
            Versi 1.0.0. Platform lowongan kerja, pekerjaan sampingan, dan tugas berhadiah untuk Android dan iOS.
          </Text>
        </Card>

        {__DEV__ && <Pressable
          onPress={() => void sendAnnouncementNotification()}
          className="items-center py-3">
          <Text className="text-sm font-semibold text-slate-500 dark:text-slate-400">Tes notifikasi pengembang</Text>
        </Pressable>}
      </View>

      <Button title="Keluar akun" variant="danger" className="mt-6" onPress={() => Alert.alert('Keluar dari akun?', 'Anda perlu masuk kembali untuk menggunakan aplikasi.', [
        { text: 'Batal', style: 'cancel' }, { text: 'Keluar', style: 'destructive', onPress: logout },
      ])} />
    </ScrollView>
  );
}
