import '../../global.css';
import * as SplashScreen from 'expo-splash-screen';
import { AppIcon, LaunchScreen } from '@/components/AppBrand';
import { AdminNoticeDelivery, NoticeDelivery } from '@/components/NoticeDelivery';
import { useEffect, useRef, useState } from 'react';
import { useNotificationRoute } from '@/hooks/useNotificationRoute';
import { useCatalogClock } from '@/hooks/useEmployer';
import { useChatReplies } from '@/hooks/useChats';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { Button } from '@/components/ui/Button';
import { useSessionReady } from '@/hooks/useSessionReady';
import { Linking, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '@/store/useAppStore';
import {
  configureNotifications,
  registerForPushNotificationsAsync,
  sendAnnouncementNotification,
} from '@/utils/notifications';

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  useEffect(() => { SplashScreen.hide(); }, []);
  return (
    <View className="flex-1 justify-center gap-4 bg-slate-50 px-6 dark:bg-slate-950">
      <AppIcon size={64} />
      <Text accessibilityRole="alert" className="text-xl font-black text-slate-900 dark:text-white">
        Halaman gagal dimuat
      </Text>
      <Button title="Coba lagi" onPress={retry} />
    </View>
  );
}

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const { status, retry, forget } = useSessionReady();
  const [opening, setOpening] = useState(true);
  useEffect(() => {
    SplashScreen.hide();
    const timer = setTimeout(() => setOpening(false), 750);
    return () => clearTimeout(timer);
  }, []);
  if (opening || status === 'loading') return <LaunchScreen />;
  if (status === 'failed') return (
    <View className="flex-1 justify-center gap-4 bg-slate-50 px-6 dark:bg-slate-950">
      <AppIcon size={64} />
      <Text className="text-xl font-black text-slate-900 dark:text-white">Sesi belum dapat diperiksa</Text>
      <Text className="text-slate-600 dark:text-slate-300">Periksa koneksi Anda, lalu coba lagi.</Text>
      <Button title="Coba lagi" onPress={retry} />
      <Button title="Masuk ulang" variant="outline" onPress={forget} />
    </View>
  );
  return <Navigation />;
}

function Navigation() {
  useCatalogClock();
  useChatReplies();
  useNotificationRoute();
  const user = useAppStore((s) => s.user);
  const setPushToken = useAppStore((s) => s.setPushToken);
  const theme = useAppStore((s) => s.theme);
  const { setColorScheme } = useColorScheme();
  const setSchemeRef = useRef(setColorScheme);

  useEffect(() => {
    setSchemeRef.current = setColorScheme;
  }, [setColorScheme]);

  useEffect(() => {
    try {
      setSchemeRef.current(theme);
    } catch {
      // darkMode flag may not be set on the very first frame; next change retries.
    }
  }, [theme]);

  // Hanya periksa izin yang sudah diberikan saat aplikasi dibuka.
  // (remote push terbatas di Expo Go Android), token null dibiarkan apa adanya.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await configureNotifications();
        const token = await registerForPushNotificationsAsync();
        if (!cancelled && token) setPushToken(token);
      } catch {
        // Abaikan: notifikasi tidak boleh menggagalkan mount aplikasi.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [setPushToken]);

  // Deep link pengumuman dev (tanpa backend): <scheme>://dev-notice?msg=... atau .../pengumuman?message=...
  useEffect(() => {
    const handleUrl = (rawUrl: string | null | undefined) => {
      try {
        if (!__DEV__ || !rawUrl || useAppStore.getState().user?.role !== 'admin') return;
        if (!rawUrl.includes('dev-notice') && !rawUrl.includes('pengumuman')) return;
        let message: string | undefined;
        const queryIndex = rawUrl.indexOf('?');
        if (queryIndex >= 0) {
          const query = rawUrl.slice(queryIndex + 1).split('#')[0];
          for (const pair of query.split('&')) {
            const eqIndex = pair.indexOf('=');
            if (eqIndex < 0) continue;
            const key = decodeURIComponent(pair.slice(0, eqIndex).replace(/\+/g, ' '));
            if (key === 'msg' || key === 'message') {
              message = decodeURIComponent(pair.slice(eqIndex + 1).replace(/\+/g, ' '));
              break;
            }
          }
        }
        void sendAnnouncementNotification(message);
      } catch {
        // Abaikan: deep link pengumuman tidak boleh menggagalkan mount/navigasi.
      }
    };

    try {
      void Linking.getInitialURL()
        .then((url) => handleUrl(url))
        .catch(() => {
          // Abaikan: URL awal tidak tersedia.
        });
      const subscription = Linking.addEventListener('url', ({ url }) => handleUrl(url));
      return () => subscription.remove();
    } catch {
      return undefined;
    }
  }, []);

  // RootLayout already waits for hydration. A store switch must never lock every route.
  const isJobSeeker = user?.role === 'job_seeker';
  const isEmployer = user?.role === 'employer';
  const isAdmin = user?.role === 'admin';
  const home = isJobSeeker ? '(jobseeker)' : isEmployer ? '(employer)' : isAdmin ? '(admin)' : undefined;
  const isGuest = !home;

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-slate-50 dark:bg-slate-950">
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      {user?.authId && isAdmin && <AdminNoticeDelivery key={user.authId} account={user.authId} />}
      {user?.authId && (isEmployer || isJobSeeker) && (
        <NoticeDelivery key={user.authId + user.role} account={user.authId} />
      )}
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={isGuest} redirectTo={home}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        <Stack.Protected guard={isJobSeeker} redirectTo="index">
          <Stack.Screen name="(jobseeker)" />
          <Stack.Screen name="certificate" />
          <Stack.Screen name="job-preferences" />
          <Stack.Screen name="profile-preview" />
          <Stack.Screen name="freelancer-boost" />
          <Stack.Screen name="create-resume" />
        </Stack.Protected>

        <Stack.Protected guard={isEmployer} redirectTo="index">
          <Stack.Screen name="(employer)" />
        </Stack.Protected>

        <Stack.Protected guard={isAdmin} redirectTo="index">
          <Stack.Screen name="(admin)" />
          <Stack.Screen name="admin-boost" />
        </Stack.Protected>
        <Stack.Protected guard={isEmployer || isJobSeeker} redirectTo="index">
          <Stack.Screen name="projects" />
          <Stack.Screen name="conversation/[id]" />
        </Stack.Protected>
        <Stack.Protected guard={isJobSeeker || isEmployer || isAdmin} redirectTo="index">
          <Stack.Screen name="change-password" />
          <Stack.Screen name="delete-account" />
        </Stack.Protected>
        <Stack.Screen name="(legal)" />
      </Stack>
    </SafeAreaView>
  );
}
