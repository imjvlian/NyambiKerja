import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SwitchToggle } from '@/components/ui/SwitchToggle';
import { useAppStore } from '@/store/useAppStore';
import { sendAnnouncementNotification } from '@/utils/notifications';

export default function SettingsScreen() {
  const router = useRouter();
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const logout = useAppStore((s) => s.logout);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Pressable onPress={() => router.back()}>
        <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
      </Pressable>
      <Text className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Pengaturan</Text>

      <View className="mt-5 gap-3">
        <Card>
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="font-bold text-slate-900 dark:text-white">Tema aplikasi</Text>
              <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">Saat ini: {theme === 'dark' ? 'Gelap' : 'Terang'}</Text>
            </View>
            <SwitchToggle value={theme === 'dark'} onValueChange={(v) => setTheme(v ? 'dark' : 'light')} accessibilityLabel="Tema aplikasi" />
          </View>
        </Card>

        <Card>
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="font-bold text-slate-900 dark:text-white">Notifikasi push</Text>
              <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">Info lamaran & task baru</Text>
            </View>
            <SwitchToggle value={pushEnabled} onValueChange={setPushEnabled} accessibilityLabel="Notifikasi push" />
          </View>
        </Card>

        <Card>
          <View className="flex-row items-center justify-between">
            <View>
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

        <Pressable
          onPress={() => void sendAnnouncementNotification()}
          className="items-center justify-center rounded-xl bg-lime-400 px-5 py-3 active:opacity-80">
          <Text className="text-base font-bold text-slate-950">Tes Pengumuman Dev</Text>
        </Pressable>
      </View>

      <Button title="Keluar akun" variant="danger" className="mt-6" onPress={logout} />
    </ScrollView>
  );
}
