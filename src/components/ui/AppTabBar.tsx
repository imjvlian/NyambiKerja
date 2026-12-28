import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types';
import { useChats } from '@/hooks/useChats';
import { useAppStore } from '@/store/useAppStore';

interface AppTabBarProps extends BottomTabBarProps {
  visibleNames: string[];
}

/**
 * Tab bar kustom: saat fokus berada di halaman detail yang disembunyikan
 * dari tab, tab terakhir yang dikunjungi dari history tetap ditandai aktif
 * sehingga selalu ada tab yang terpilih.
 */
export function AppTabBar({ state, descriptors, emitter, navigateToTab, insets, visibleNames }: AppTabBarProps) {
  const theme = useAppStore((s) => s.theme);
  const { threads } = useChats();
  const chatUnreadCount = threads.filter(item => item.unread).length;
  const lastActiveTabName = useAppStore((s) => s.lastActiveTabName);
  const setLastActiveTabName = useAppStore((s) => s.setLastActiveTabName);
  const isDark = theme === 'dark';
  const activeColor = isDark ? '#D4FF00' : '#4D7C0F';
  const inactiveColor = isDark ? '#94A3B8' : '#64748B';

  const visibleRoutes = state.routes.filter((route) => visibleNames.includes(route.name));
  const focusedRoute = state.routes[state.index];

  // Ingat tab terlihat terakhir yang fokus; dipakai saat halaman detail
  // (route tersembunyi) yang sedang fokus, agar tab asal tetap terpilih.
  useEffect(() => {
    if (focusedRoute && visibleNames.includes(focusedRoute.name)) {
      setLastActiveTabName(focusedRoute.name);
    }
    // visibleNames adalah array literal dari layout dan stabil isinya.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusedRoute?.key, focusedRoute?.name, setLastActiveTabName]);

  let activeKey: string | undefined = focusedRoute?.key;
  if (activeKey && !visibleRoutes.some((r) => r.key === activeKey)) {
    activeKey = visibleRoutes.find((r) => r.name === lastActiveTabName)?.key;
    if (!activeKey) {
      const history = (state as { history?: { key: string }[] }).history ?? [];
      for (let i = history.length - 1; i >= 0; i--) {
        const key = history[i].key;
        if (visibleRoutes.some((r) => r.key === key)) {
          activeKey = key;
          break;
        }
      }
    }
    activeKey ??= visibleRoutes[0]?.key;
  }

  return (
    <View
      className="flex-row border-t border-slate-200 bg-white px-2 pt-1.5 dark:border-slate-800 dark:bg-slate-950"
      style={{ paddingBottom: Math.max(insets.bottom, 8) }}>
      {visibleRoutes.map((route) => {
        const descriptor = descriptors[route.key];
        const isActive = route.key === activeKey;
        const color = isActive ? activeColor : inactiveColor;
        const label = descriptor.options.title ?? route.name;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={route.name === 'chat' && chatUnreadCount ? `Chat, ${chatUnreadCount} belum dibaca` : label}
            onPress={() => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!event.defaultPrevented) navigateToTab(route.key);
            }}
            className="flex-1 items-center gap-0.5 py-1">
            <View className="relative">
              {descriptor.options.tabBarIcon?.({ color, size: 24, focused: isActive })}
              {route.name === 'chat' && chatUnreadCount > 0 ? (
                <View className="absolute -right-2.5 -top-1.5 h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1">
                  <Text className="text-[10px] font-black text-white">{chatUnreadCount > 9 ? '9+' : chatUnreadCount}</Text>
                </View>
              ) : null}
            </View>
            <Text style={{ color }} className={`text-[11px] ${isActive ? 'font-bold' : 'font-medium'}`}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
