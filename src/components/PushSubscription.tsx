import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { clientFor } from '@/lib/media';
import { useNotificationSettings } from '@/store/notificationSettings';
import { useAppStore } from '@/store/useAppStore';
import type { AppUser } from '@/types';
import { registerForPushNotificationsAsync } from '@/utils/notifications';
import { pushTopics } from '@/utils/notificationPolicy';

let pending = Promise.resolve();

export function PushSubscription({ user }: { user: AppUser }) {
  const { preferences, ready } = useNotificationSettings(user);
  const token = useAppStore(state => state.pushToken);
  const account = user.authId;
  useEffect(() => {
    if (!ready || !account || Platform.OS !== 'android' || !Constants.expoConfig?.extra?.internalBeta) return;
    let active = true;
    let lastSync = 0;
    const current = () => active && useAppStore.getState().user?.authId === account;
    const topics = pushTopics(user.role, preferences);
    function sync() {
      if (!account || Date.now() - lastSync < 3600000) return;
      pending = pending.then(async () => {
        if (!current()) return;
        const client = await clientFor(account);
        const allowed = topics.length > 0 && (await Notifications.getPermissionsAsync()).granted;
        if (allowed && !token) return;
        if (!current()) return;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 12000);
        try {
          const { error } = await client.rpc('sync_beta_push', {
            device_token: allowed ? token : null, topics: allowed ? topics : [],
          }).abortSignal(controller.signal);
          if (!error) lastSync = Date.now();
        } finally { clearTimeout(timer); }
      }).catch(() => undefined);
    }
    sync();
    const listener = AppState.addEventListener('change', state => { if (state === 'active') sync(); });
    const rotation = Notifications.addPushTokenListener(deviceToken => {
      if (!current() || !preferences.instant) return;
      // On Android reading the native token itself emits this event.
      void registerForPushNotificationsAsync(deviceToken).then(next => {
        if (current() && next) useAppStore.getState().setPushToken(next);
      });
    });
    return () => { active = false; listener.remove(); rotation.remove(); };
  }, [ready, account, token, preferences, user.role]);
  return null;
}
