import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { useAppStore, useStoreHydrated } from '@/store/useAppStore';
import { notificationRoute } from '@/utils/notificationPolicy';
import { activeRecipient } from '@/store/notificationSettings';

export function useNotificationRoute() {
  const role = useAppStore(s => s.user?.role);
  const ready = useStoreHydrated();
  const handled = useRef<string | null>(null);

  useEffect(() => {
    if (!ready || Platform.OS === 'web') return;
    function open(response: Notifications.NotificationResponse | null) {
      if (!response) return;
      const { identifier, content } = response.notification.request;
      if (handled.current === identifier) return;
      handled.current = identifier;
      Notifications.clearLastNotificationResponse();
      if (!role || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
      if (!content.data?.recipient || content.data.recipient !== activeRecipient()) return;
      const route = notificationRoute(role, content.data?.type);
      if (route) router.navigate(route);
    }
    open(Notifications.getLastNotificationResponse());
    const subscription = Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, [ready, role]);
}
