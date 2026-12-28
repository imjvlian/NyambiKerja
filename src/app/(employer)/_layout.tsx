import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTabBar } from '@/components/ui/AppTabBar';
import { useAppStore } from '@/store/useAppStore';

export default function EmployerLayout() {
  const theme = useAppStore((s) => s.theme);
  const insets = useSafeAreaInsets();
  const isDark = theme === 'dark';

  return (
    <Tabs
      backBehavior="history"
      tabBar={(props) => <AppTabBar {...props} visibleNames={['index', 'applicants', 'post-job', 'chat', 'company-profile']} />}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isDark ? '#D4FF00' : '#84CC16',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          backgroundColor: isDark ? '#020617' : '#FFFFFF',
          borderTopColor: isDark ? '#1E293B' : '#E2E8F0',
          height: 64 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 6,
        },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Beranda', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'business' : 'business-outline'} size={size} color={color as string} /> }} />
      <Tabs.Screen name="applicants" options={{ title: 'Pelamar', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'people' : 'people-outline'} size={size} color={color as string} /> }} />
      <Tabs.Screen name="post-job" options={{ title: 'Posting', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'add-circle' : 'add-circle-outline'} size={size} color={color as string} /> }} />
      <Tabs.Screen name="chat" options={{ title: 'Chat', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'chatbubbles' : 'chatbubbles-outline'} size={size} color={color as string} /> }} />
      <Tabs.Screen name="company-profile" options={{ title: 'Profil', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'briefcase' : 'briefcase-outline'} size={size} color={color as string} /> }} />
      <Tabs.Screen name="chat/[id]" options={{ href: null }} />
      <Tabs.Screen name="proofs" options={{ href: null }} />
      <Tabs.Screen name="post-gig" options={{ href: null }} />
      <Tabs.Screen name="jobs" options={{ href: null }} />
      <Tabs.Screen name="wallet" options={{ href: null }} />
      <Tabs.Screen name="topup" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="notifications" options={{ href: null }} />
      <Tabs.Screen name="boost/[id]" options={{ href: null }} />
      <Tabs.Screen name="pelamar/[id]" options={{ href: null }} />
      <Tabs.Screen name="freelancers" options={{ href: null }} />
      <Tabs.Screen name="freelancer/[id]" options={{ href: null }} />
    </Tabs>
  );
}
