import Constants from 'expo-constants';
import { useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { activeRecipient, allowsInstantNotification } from '@/store/notificationSettings';
import { useAppStore } from '@/store/useAppStore';
import { registerForPushNotificationsAsync } from '@/utils/notifications';
import { submitPushTest } from '@/utils/pushTest';
import { Button } from './ui/Button';

export function AdminPushTest() {
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  if (Platform.OS !== 'android' || Constants.expoConfig?.extra?.internalBeta !== true) return null;

  async function send() {
    const recipient = activeRecipient();
    const current = () => useAppStore.getState().user?.role === 'admin' &&
      recipient === activeRecipient() && allowsInstantNotification('dev-announcement');
    if (!recipient || !current() || lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      const token = useAppStore.getState().pushToken ?? await registerForPushNotificationsAsync();
      if (!current()) return;
      if (!token) {
        Alert.alert('Token push belum tersedia', 'Periksa izin, koneksi, dan konfigurasi Firebase.');
        return;
      }
      await submitPushTest(token, recipient);
      if (current()) Alert.alert('Permintaan diterima Expo', 'Periksa apakah notifikasi uji muncul di perangkat ini.');
    } catch {
      if (current()) Alert.alert('Tes push belum terkonfirmasi', 'Periksa koneksi dan konfigurasi FCM.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return <Button variant="outline" disabled={busy} title={busy ? 'Mengirim…' : 'Tes push di HP ini'} onPress={() => void send()} />;
}
