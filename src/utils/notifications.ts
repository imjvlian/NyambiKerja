import { allowsInstantNotification } from '@/store/notificationSettings';
import Constants from 'expo-constants';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const DEFAULT_NOTIFICATION_CHANNEL_ID = 'default';

export function quietPermission(result: Notifications.NotificationPermissionsStatus) {
  return result.ios?.status === IosAuthorizationStatus.PROVISIONAL;
}

export async function scheduleInterview(at: number) {
  await ensureAndroidChannel();
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted && !quietPermission(permission) && !(await Notifications.requestPermissionsAsync()).granted) return undefined;
  if (at <= Date.now()) return undefined;
  return Notifications.scheduleNotificationAsync({
    content: { data: { type: 'interview_reminder' }, title: 'Jadwal wawancara', body: 'Wawancara dimulai 30 menit lagi. Periksa rincian di Lamaran saya.', sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(at), channelId: DEFAULT_NOTIFICATION_CHANNEL_ID },
  });
}

export function cancelInterview(id: string) {
  return Notifications.cancelScheduledNotificationAsync(id);
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(DEFAULT_NOTIFICATION_CHANNEL_ID, {
    name: 'Umum',
    importance: AndroidImportance.MAX,
  });
}

/**
 * Pasang handler foreground (banner+list, sound, badge) dan channel Android "default"/"Umum".
 * SDK 58: `shouldShowAlert` deprecated, diganti `shouldShowBanner` + `shouldShowList`.
 * Tidak pernah throw.
 */
export async function configureNotifications(): Promise<void> {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
    await ensureAndroidChannel();
  } catch {
    // Notifikasi tidak tersedia (mis. web) — aplikasi tetap berjalan.
  }
}

/**
 * Ambil Expo push token jika sudah diizinkan. Return null bila izin ditolak/tidak tersedia.
 * Remote push tidak tersedia di Expo Go Android (SDK 53+) — kegagalan ditangkap, tidak crash.
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  try {
    if (Platform.OS !== 'android' && Platform.OS !== 'ios') return null;

    // Channel harus dibuat sebelum prompt izin Android 13+.
    await ensureAndroidChannel();

    if (!(await Notifications.getPermissionsAsync()).granted) return null;

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    const token = projectId
      ? await Notifications.getExpoPushTokenAsync({ projectId })
      : await Notifications.getExpoPushTokenAsync();
    return token.data ?? null;
  } catch {
    return null;
  }
}

/**
 * Notifikasi lokal segera untuk simulasi aksi di store. Tidak pernah throw.
 * SDK 58: trigger `{ channelId }` (ChannelAwareTriggerInput) = kirim segera
 * dengan channel Android "default"; di iOS channelId diabaikan (immediate).
 */
export async function sendLocalNotification(
  title: string,
  body: string,
  data?: Record<string, unknown>,
): Promise<void> {
  try {
    if (!allowsInstantNotification(data?.type)) return;
    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted && !quietPermission(permission)) return;
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true, priority: 'high', data: data ?? {} },
      trigger: { channelId: DEFAULT_NOTIFICATION_CHANNEL_ID },
    });
  } catch {
    // Abaikan: notifikasi bersifat fire-and-forget.
  }
}

/** Pengumuman tes dari developer (tanpa backend) via notifikasi lokal. Tidak pernah throw. */
export async function sendAnnouncementNotification(message?: string): Promise<void> {
  const trimmed = message?.trim();
  await sendLocalNotification(
    'Pengumuman dari Dev',
    trimmed ? trimmed : 'Ini pengumuman tes dari developer. Aplikasi Nyambi Kerja berjalan normal.',
    { type: 'dev-announcement' },
  );
}

