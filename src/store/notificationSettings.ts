import { localKey } from '@/utils/environment';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AppUser } from '@/types';
import { allowsInstant, defaultPreferences, notificationOwner, type NotificationPreferences } from '@/utils/notificationPolicy';

const usePreferences = create<{ accounts: Record<string, NotificationPreferences> }>()(
  persist(() => ({ accounts: {} }), {
    name: localKey('nyambi-notification-settings'),
    storage: createJSONStorage(() => AsyncStorage),
  }),
);

// Resolve the current user at send time without importing useAppStore from its own notification helper.
let activeUser: () => AppUser | null = () => null;
export function bindNotificationAccount(getUser: typeof activeUser) {
  activeUser = getUser;
}

export function allowsInstantNotification(type?: unknown) {
  const owner = notificationOwner(activeUser());
  if (!owner || !usePreferences.persist.hasHydrated()) return false;
  return allowsInstant(usePreferences.getState().accounts[owner] ?? defaultPreferences, type);
}

export function useNotificationSettings(user: AppUser | null) {
  const owner = notificationOwner(user);
  const preferences = usePreferences(s => s.accounts[owner] ?? defaultPreferences);
  const hydrated = useSyncExternalStore(
    usePreferences.persist.onFinishHydration, usePreferences.persist.hasHydrated, () => false,
  );
  const ready = hydrated && Boolean(owner);

  function update(key: keyof NotificationPreferences, value: boolean) {
    if (!ready || owner !== notificationOwner(activeUser())) return;
    usePreferences.setState(({ accounts }) => ({
      accounts: { ...accounts, [owner]: { ...(accounts[owner] ?? defaultPreferences), [key]: value } },
    }));
  }

  return { preferences, ready, update };
}
