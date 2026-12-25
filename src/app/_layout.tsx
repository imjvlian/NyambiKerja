import '../../global.css';
import { useEffect, useRef } from 'react';
import { Text, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { useAppStore, useStoreHydrated } from '@/store/useAppStore';

function Splash() {
  return (
    <View className="flex-1 items-center justify-center bg-white dark:bg-slate-900">
      <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary">
        <Text className="text-2xl font-black text-slate-950">NK</Text>
      </View>
      <Text className="mt-4 text-xl font-black text-slate-900 dark:text-white">Nyambi Kerja</Text>
    </View>
  );
}

export default function RootLayout() {
  const user = useAppStore((s) => s.user);
  const theme = useAppStore((s) => s.theme);
  const hydrated = useStoreHydrated();
  const segments = useSegments();
  const router = useRouter();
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

  const firstSegment = segments[0] as string | undefined;

  useEffect(() => {
    if (!hydrated) return;
    const expected = !user ? '(auth)' : user.role === 'job_seeker' ? '(jobseeker)' : '(employer)';
    if (firstSegment === expected) return;
    if (expected === '(auth)') router.replace('/(auth)/login');
    else if (expected === '(jobseeker)') router.replace('/(jobseeker)/index');
    else router.replace('/(employer)/index');
  }, [hydrated, user, firstSegment, router]);

  if (!hydrated) return <Splash />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(jobseeker)" />
      <Stack.Screen name="(employer)" />
      <Stack.Screen name="index" />
    </Stack>
  );
}
