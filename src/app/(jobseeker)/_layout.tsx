import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTabBar } from '@/components/ui/AppTabBar';
import { useAppStore } from '@/store/useAppStore';
import { useJobAlerts } from '@/hooks/useJobAlerts';

export default function JobseekerLayout() {
  useJobAlerts();
  const theme = useAppStore((s) => s.theme);
  const insets = useSafeAreaInsets();
  const isDark = theme === 'dark';

  return (
    <Tabs
      backBehavior="history"
      tabBar={(props) => <AppTabBar {...props} visibleNames={['index', 'lowongan', 'gigs', 'chat', 'profile']} />}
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
      <Tabs.Screen name="index" options={{ title: 'Beranda', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color as string} /> }} />
      <Tabs.Screen name="lowongan" options={{ title: 'Lowongan', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'search' : 'search-outline'} size={size} color={color as string} /> }} />
      <Tabs.Screen name="gigs" options={{ title: 'Sampingan', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'briefcase' : 'briefcase-outline'} size={size} color={color as string} /> }} />
      <Tabs.Screen name="chat" options={{ title: 'Chat', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'chatbubbles' : 'chatbubbles-outline'} size={size} color={color as string} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={color as string} /> }} />
      <Tabs.Screen name="portfolio" options={{ title: 'Portofolio', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'grid' : 'grid-outline'} size={size} color={color as string} /> }} />
      <Tabs.Screen name="portfolio/[id]" options={{ title: 'Portofolio Detail' }} />
      <Tabs.Screen name="portfolio/upload" options={{ title: 'Upload Portofolio', href: null }} />
      <Tabs.Screen name="job/[id]" options={{ href: null }} />
      <Tabs.Screen name="gig/[id]" options={{ href: null }} />
      <Tabs.Screen name="gig/index" options={{ href: null }} />
      <Tabs.Screen name="chat/[id]" options={{ href: null }} />
      <Tabs.Screen name="applications" options={{ href: null }} />
      <Tabs.Screen name="wallet" options={{ href: null }} />
      <Tabs.Screen name="notifications" options={{ href: null }} />
      <Tabs.Screen name="edit-profile" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="withdraw" options={{ href: null }} />
      <Tabs.Screen name="saved" options={{ href: null }} />
    </Tabs>
  );
}
