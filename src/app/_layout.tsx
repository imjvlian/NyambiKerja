import '../../global.css';
import { useEffect, useRef } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore, useStoreHydrated } from '@/store/useAppStore';
import { configureNotifications, registerForPushNotificationsAsync } from '@/utils/notifications';

export default function RootLayout() {
  const user = useAppStore((s) => s.user);
  const setPushToken = useAppStore((s) => s.setPushToken);
  const theme = useAppStore((s) => s.theme);
  const hydrated = useStoreHydrated();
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

  // Registrasi push token sekali saat root mount. Helper tidak pernah throw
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

  const isGuest = hydrated && !user;
  const isJobSeeker = hydrated && user?.role === 'job_seeker';
  const isEmployer = hydrated && user?.role === 'employer';
  const isAdmin = hydrated && user?.role === 'admin';

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-slate-50 dark:bg-slate-950">
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />

        <Stack.Protected guard={isGuest} redirectTo={isAdmin ? '(admin)' : isEmployer ? '(employer)' : '(jobseeker)'}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        <Stack.Protected guard={isJobSeeker} redirectTo={isAdmin ? '(admin)' : isEmployer ? '(employer)' : '(auth)'}>
          <Stack.Screen name="(jobseeker)" />
        </Stack.Protected>

        <Stack.Protected guard={isEmployer} redirectTo={isAdmin ? '(admin)' : isJobSeeker ? '(jobseeker)' : '(auth)'}>
          <Stack.Screen name="(employer)" />
        </Stack.Protected>

        <Stack.Protected guard={isAdmin} redirectTo={isJobSeeker ? '(jobseeker)' : isEmployer ? '(employer)' : '(auth)'}>
          <Stack.Screen name="(admin)" />
        </Stack.Protected>
      </Stack>
    </SafeAreaView>
  );
}
