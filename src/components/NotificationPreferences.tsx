import { AppIcon } from './AppBrand';
import { useCallback, useState } from 'react';
import { Alert, AppState, Platform, ScrollView, Text, View } from 'react-native';
import { openSettings } from 'expo-linking';
import * as Notifications from 'expo-notifications';
import { useFocusEffect } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { SwitchToggle } from '@/components/ui/SwitchToggle';
import { useNotificationSettings } from '@/store/notificationSettings';
import { useAppStore } from '@/store/useAppStore';
import { categoryLabels, type Category } from '@/utils/notificationPolicy';
import { quietPermission, sendAnnouncementNotification } from '@/utils/notifications';

type Permission = 'loading' | 'allowed' | 'quiet' | 'ask' | 'blocked' | 'unavailable';
const permissionLabels: Record<Permission, string> = {
  loading: 'Memeriksa izin perangkat…',
  allowed: 'Perangkat mengizinkan notifikasi.',
  quiet: 'Notifikasi diizinkan tanpa suara.',
  ask: 'Izinkan notifikasi untuk menerima pemberitahuan di perangkat.',
  blocked: 'Notifikasi diblokir. Ubah izin di pengaturan perangkat.',
  unavailable: 'Izin perangkat tidak dapat diperiksa.',
};

async function checkPermission(request = false): Promise<Permission> {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') return 'unavailable';
  try {
    const result = request
      ? await Notifications.requestPermissionsAsync()
      : await Notifications.getPermissionsAsync();
    if (quietPermission(result)) return 'quiet';
    if (result.granted) return 'allowed';
    return result.canAskAgain && result.status !== 'denied' ? 'ask' : 'blocked';
  } catch {
    return 'unavailable';
  }
}

export function NotificationPreferences() {
  const user = useAppStore(s => s.user);
  const { preferences, ready, update } = useNotificationSettings(user);
  const [permission, setPermission] = useState<Permission>('loading');

  useFocusEffect(useCallback(() => {
    let active = true;
    async function refresh() {
      const status = await checkPermission();
      if (active) setPermission(status);
    }
    void refresh();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') void refresh();
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []));

  return (
    <Card className="gap-3">
      <Text className="text-lg font-black text-slate-900 dark:text-white">Notifikasi</Text>
      <Text accessibilityLiveRegion="polite" className="text-sm leading-5 text-slate-600 dark:text-slate-300">
        {permissionLabels[permission]}
      </Text>
      {permission === 'ask' && (
        <Button title="Izinkan notifikasi" onPress={async () => {
          setPermission('loading');
          setPermission(await checkPermission(true));
        }} />
      )}
      {permission === 'blocked' && (
        <Button title="Buka pengaturan perangkat" variant="outline"
          onPress={() => void openSettings().catch(() => Alert.alert('Pengaturan tidak dapat dibuka', 'Buka pengaturan notifikasi aplikasi di perangkat Anda.'))} />
      )}
      {permission === 'unavailable' && Platform.OS !== 'web' && (
        <Button title="Periksa lagi" variant="outline" onPress={async () => setPermission(await checkPermission())} />
      )}
      {ready ? (
        <>
          <View className="min-h-12 flex-row items-center justify-between gap-3 border-t border-slate-200 pt-2 dark:border-slate-700">
            <Text className="flex-1 font-bold text-slate-900 dark:text-white">Notifikasi instan</Text>
            <SwitchToggle value={preferences.instant} onValueChange={value => update('instant', value)}
              accessibilityLabel="Notifikasi instan" />
          </View>
          {preferences.instant && (
            <View>
              {(Object.keys(categoryLabels) as Category[]).map(category => {
                if (category === 'jobs' && user?.role !== 'job_seeker') return null;
                return (
                  <View key={category} className="min-h-11 flex-row items-center justify-between gap-3">
                    <Text className="flex-1 text-slate-700 dark:text-slate-200">{categoryLabels[category]}</Text>
                    <SwitchToggle value={preferences[category]} accessibilityLabel={categoryLabels[category]}
                      onValueChange={value => update(category, value)} />
                  </View>
                );
              })}
            </View>
          )}
          {__DEV__ && preferences.instant && preferences.other && (permission === 'allowed' || permission === 'quiet') && (
            <Button title="Tes notifikasi lokal" variant="outline" onPress={() => void sendAnnouncementNotification()} />
          )}
        </>
      ) : (
        <Text className="text-slate-600 dark:text-slate-300">Memuat preferensi…</Text>
      )}
      <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">
        Pilihan ini berlaku untuk akun ini di perangkat ini. Riwayat dalam aplikasi tetap tersedia.
        {user?.role === 'job_seeker' ? ' Pengingat wawancara diatur terpisah di Lamaran saya dan memerlukan izin perangkat.' : ''}
      </Text>
      <Text className="text-sm text-slate-600 dark:text-slate-300">Notifikasi email belum tersedia.</Text>
    </Card>
  );
}

export function SettingsScreen() {
  const theme = useAppStore(s => s.theme);
  const setTheme = useAppStore(s => s.setTheme);
  const logout = useAppStore(s => s.logout);
  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-3 px-5 pb-10 pt-6">
      <ScreenHeading title="Pengaturan" />
      <Card>
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1">
            <Text className="font-bold text-slate-900 dark:text-white">Tema gelap</Text>
            <Text className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Tema {theme === 'dark' ? 'gelap' : 'terang'} aktif
            </Text>
          </View>
          <SwitchToggle value={theme === 'dark'} onValueChange={v => setTheme(v ? 'dark' : 'light')} accessibilityLabel="Tema gelap" />
        </View>
      </Card>
      <NotificationPreferences />
      <Card>
        <View className="flex-row items-center gap-2"><AppIcon size={36} /><Text className="font-bold text-slate-900 dark:text-white">Tentang Nyambi Kerja</Text></View>
        <Text className="mt-1 text-sm leading-5 text-slate-600 dark:text-slate-300">
          Versi 1.0.0. Platform lowongan kerja, pekerjaan sampingan, dan tugas berhadiah untuk Android dan iOS.
        </Text>
      </Card>
      <Button title="Keluar akun" variant="danger" onPress={() => Alert.alert('Keluar dari akun?', 'Anda perlu masuk kembali untuk menggunakan aplikasi.', [
        { text: 'Batal', style: 'cancel' }, { text: 'Keluar', style: 'destructive', onPress: logout },
      ])} />
    </ScrollView>
  );
}
