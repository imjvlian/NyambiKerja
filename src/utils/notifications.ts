import { activeRecipient, allowsInstantNotification } from '@/store/notificationSettings';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const DEFAULT_NOTIFICATION_CHANNEL_ID = 'default';

export function quietPermission(result: Notifications.NotificationPermissionsStatus) {
  return result.ios?.status === IosAuthorizationStatus.PROVISIONAL;
}

export type Permission = 'loading' | 'allowed' | 'quiet' | 'ask' | 'blocked' | 'unavailable';

export async function checkPermission(request = false): Promise<Permission> {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') return 'unavailable';
  try {
    if (request) await ensureAndroidChannel();
    const result = request
      ? await Notifications.requestPermissionsAsync()
      : await Notifications.getPermissionsAsync();
    if (quietPermission(result)) return 'quiet';
    if (result.granted) return 'allowed';
    return result.canAskAgain ? 'ask' : 'blocked';
  } catch {
    return 'unavailable';
  }
}

export async function scheduleInterview(at: number) {
  const recipient = activeRecipient();
  if (!recipient || at <= Date.now()) return undefined;
  await ensureAndroidChannel();
  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted && !quietPermission(permission) && permission.canAskAgain) {
    permission = await Notifications.requestPermissionsAsync();
  }
  if (!permission.granted && !quietPermission(permission)) return undefined;
  if (at <= Date.now() || recipient !== activeRecipient()) return undefined;
  return Notifications.scheduleNotificationAsync({
    content: { data: { type: 'interview_reminder', recipient }, title: 'Jadwal wawancara', body: 'Wawancara dimulai 30 menit lagi. Periksa Lamaran.', sound: !quietPermission(permission) },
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
      handleNotification: async notification => {
        const { recipient, type, remote } = notification.request.content.data ?? {};
        // Foreground changes already have local notices. Android presents remote alerts in the background.
        const show = !remote && !!recipient && recipient === activeRecipient()
          && (type === 'interview_reminder' || allowsInstantNotification(type));
        return { shouldShowBanner: show, shouldShowList: show,
          shouldPlaySound: show && !!notification.request.content.sound, shouldSetBadge: false };
      },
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
export async function registerForPushNotificationsAsync(deviceToken?: Notifications.DevicePushToken): Promise<string | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      registerDevice(deviceToken),
      new Promise<null>(resolve => { timer = setTimeout(() => resolve(null), 15000); }),
    ]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

let exchange: { native: Notifications.DevicePushToken; result: Promise<string | null>; until: number } | undefined;

async function registerDevice(deviceToken?: Notifications.DevicePushToken): Promise<string | null> {
  try {
    if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
        (Platform.OS !== 'android' && Platform.OS !== 'ios')) return null;

    // Channel harus dibuat sebelum prompt izin Android 13+.
    await ensureAndroidChannel();

    if (!(await Notifications.getPermissionsAsync()).granted) return null;

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) return null;
    const native = deviceToken ?? await Notifications.getDevicePushTokenAsync();
    if (exchange && Date.now() < exchange.until && exchange.native.type === native.type &&
        exchange.native.data === native.data) return exchange.result;
    const result = Notifications.getExpoPushTokenAsync({ projectId, devicePushToken: native })
      .then(token => token.data ?? null);
    exchange = { native, result, until: Date.now() + 15000 };
    try {
      const token = await result;
      return exchange?.result === result ? token : null;
    } finally {
      if (exchange?.result === result) exchange = undefined;
    }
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
    const recipient = activeRecipient();
    if (!recipient || !allowsInstantNotification(data?.type)) return;
    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted && !quietPermission(permission)) return;
    if (activeRecipient() !== recipient || !allowsInstantNotification(data?.type)) return;
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: !quietPermission(permission), priority: 'high', data: { ...data, recipient } },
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

