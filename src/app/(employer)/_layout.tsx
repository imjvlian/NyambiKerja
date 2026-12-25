import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';

export default function EmployerLayout() {
  const theme = useAppStore((s) => s.theme);
  const isDark = theme === 'dark';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#65A30D',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
          borderTopColor: isDark ? '#1E293B' : '#E2E8F0',
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Beranda', tabBarIcon: ({ color, size }) => <Ionicons name="business" size={size} color={color as string} /> }} />
      <Tabs.Screen name="applicants" options={{ title: 'Pelamar', tabBarIcon: ({ color, size }) => <Ionicons name="people" size={size} color={color as string} /> }} />
      <Tabs.Screen name="post-job" options={{ title: 'Posting', tabBarIcon: ({ color, size }) => <Ionicons name="add-circle" size={size} color={color as string} /> }} />
      <Tabs.Screen name="verify" options={{ title: 'Verifikasi', tabBarIcon: ({ color, size }) => <Ionicons name="checkmark-circle" size={size} color={color as string} /> }} />
      <Tabs.Screen name="wallet" options={{ title: 'Dompet', tabBarIcon: ({ color, size }) => <Ionicons name="wallet" size={size} color={color as string} /> }} />
      <Tabs.Screen name="post-gig" options={{ href: null }} />
      <Tabs.Screen name="jobs" options={{ href: null }} />
      <Tabs.Screen name="company-profile" options={{ href: null }} />
      <Tabs.Screen name="topup" options={{ href: null }} />
    </Tabs>
  );
}
