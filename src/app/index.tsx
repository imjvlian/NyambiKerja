import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppStore, useStoreHydrated } from '@/store/useAppStore';

export default function Index() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const hydrated = useStoreHydrated();

  useEffect(() => {
    if (!hydrated) return;
    if (!user) router.replace('/(auth)/login');
    else if (user.role === 'admin') router.replace('/(admin)/index');
    else if (user.role === 'job_seeker') router.replace('/(jobseeker)');
    else router.replace('/(employer)');
  }, [hydrated, user, router]);

  return (
    <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-slate-950">
      <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary">
        <Text className="text-2xl font-black text-slate-950">NK</Text>
      </View>
      <Text className="mt-4 text-xl font-black text-slate-900 dark:text-white">Nyambi Kerja</Text>
    </View>
  );
}
