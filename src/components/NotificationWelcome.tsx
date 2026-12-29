import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { openSettings } from 'expo-linking';
import { useEffect, useRef, useState } from 'react';
import { Alert, AppState, Modal, Platform, Text, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { useNotificationSettings } from '@/store/notificationSettings';
import type { AppUser } from '@/types';
import { localKey } from '@/utils/environment';
import { checkPermission, registerForPushNotificationsAsync } from '@/utils/notifications';
import { Button } from './ui/Button';

export function NotificationWelcome({ user }: { user: AppUser }) {
  const { ready, preferences } = useNotificationSettings(user);
  const enabled = ready && preferences.instant && (Platform.OS === 'ios' || Platform.OS === 'android');
  const key = localKey('notification-welcome-v1-' + user.authId);
  const [prompt, setPrompt] = useState<'ask' | 'blocked'>();
  const busy = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let revision = 0;
    let registered = false;
    async function refresh() {
      const id = ++revision;
      const permission = await checkPermission();
      if (!active || id !== revision) return;
      if (permission === 'allowed') {
        setPrompt(undefined);
        if (registered) return;
        const token = await registerForPushNotificationsAsync();
        if (active && id === revision && token) {
          registered = true;
          useAppStore.getState().setPushToken(token);
        }
        return;
      }
      registered = false;
      if (permission !== 'unavailable' && useAppStore.getState().pushToken) useAppStore.getState().setPushToken(null);
      if (permission !== 'ask' && permission !== 'blocked') return;
      const seen = await AsyncStorage.getItem(key).catch(() => 'skip');
      if (active && id === revision && !seen && !busy.current) setPrompt(permission);
    }
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active' && !busy.current) void refresh();
    });
    if (AppState.currentState !== 'background') void refresh();
    return () => { active = false; subscription.remove(); };
  }, [enabled, key]);

  if (!enabled || !prompt) return null;
  const blocked = prompt === 'blocked';
  async function choose(activate: boolean) {
    if (busy.current) return;
    busy.current = true;
    setPrompt(undefined);
    try {
      await AsyncStorage.setItem(key, 'seen').catch(() => undefined);
      if (!activate || useAppStore.getState().user?.authId !== user.authId) return;
      if (blocked) {
        await openSettings().catch(() => Alert.alert('Buka pengaturan notifikasi di perangkat Anda.'));
        return;
      }
      const result = await checkPermission(true);
      if (useAppStore.getState().user?.authId !== user.authId) return;
      if (result === 'blocked') setPrompt('blocked');
      if (result === 'unavailable') Alert.alert('Izin belum tersedia', 'Coba lagi melalui Pengaturan.');
      if (result === 'allowed') {
        const token = await registerForPushNotificationsAsync();
        if (token && useAppStore.getState().user?.authId === user.authId) useAppStore.getState().setPushToken(token);
      }
    } finally { busy.current = false; }
  }
  return (
    <Modal transparent animationType="fade" onRequestClose={() => void choose(false)}>
      <View className="flex-1 items-center justify-center bg-black/50 px-6">
        <View className="w-full max-w-sm gap-4 rounded-3xl bg-white p-6 dark:bg-slate-900">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-primary">
            <Ionicons name="notifications-outline" size={25} color="#0f172a" />
          </View>
          <Text accessibilityRole="header" className="text-xl font-black text-slate-900 dark:text-white">
            {blocked ? 'Notifikasi diblokir' : 'Aktifkan notifikasi?'}
          </Text>
          <Text className="text-base leading-6 text-slate-600 dark:text-slate-300">
            {blocked ? 'Izinkan notifikasi Nyambi Kerja di pengaturan perangkat.' :
              user.role === 'job_seeker' ? 'Dapatkan kabar lamaran, jadwal wawancara, dan pesan baru.' :
              user.role === 'employer' ? 'Dapatkan kabar pelamar dan pesan baru.' : 'Terima pemberitahuan aktivitas yang perlu ditinjau.'}
          </Text>
          <Button title={blocked ? 'Buka pengaturan' : 'Aktifkan'} onPress={() => void choose(true)} />
          <Button title="Nanti saja" variant="outline" onPress={() => void choose(false)} />
        </View>
      </View>
    </Modal>
  );
}
