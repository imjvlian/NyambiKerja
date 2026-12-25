import '../../global.css';
import { useEffect, useRef } from 'react';
import { Stack } from 'expo-router';
import { useColorScheme } from 'nativewind';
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

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />

      <Stack.Protected guard={isGuest} redirectTo={isEmployer ? '(employer)' : '(jobseeker)'}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={isJobSeeker} redirectTo={isEmployer ? '(employer)' : '(auth)'}>
        <Stack.Screen name="(jobseeker)" />
      </Stack.Protected>

      <Stack.Protected guard={isEmployer} redirectTo={isJobSeeker ? '(jobseeker)' : '(auth)'}>
        <Stack.Screen name="(employer)" />
      </Stack.Protected>
    </Stack>
  );
}
