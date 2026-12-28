import { Redirect } from 'expo-router';
import { Landing } from '@/components/Landing';
import { LaunchScreen } from '@/components/AppBrand';
import { useAppStore, useStoreHydrated } from '@/store/useAppStore';

export default function Index() {
  const user = useAppStore(s => s.user);
  const hydrated = useStoreHydrated();
  if (!hydrated) return <LaunchScreen />;
  if (!user) return <Landing />;
  if (user.role === 'admin') return <Redirect href="/(admin)" />;
  return <Redirect href={user.role === 'job_seeker' ? '/(jobseeker)' : '/(employer)'} />;
}
