import '../../global.css';
import { useEffect, useRef } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore, useStoreHydrated } from '@/store/useAppStore';

export default function RootLayout() {
  const user = useAppStore((s) => s.user);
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
