import * as SecureStore from 'expo-secure-store';
import type { Session } from '@supabase/supabase-js';
import { Alert, AppState } from 'react-native';
import { getSupabase } from './supabase';
import { verifiedProfile } from '@/utils/auth';
import { openAccount, useAppStore } from '@/store/useAppStore';

const key = 'nyambi.refresh.' + (process.env.EXPO_PUBLIC_SUPABASE_URL?.split('/')[2]?.split('.')[0] ?? 'missing');
let detach: (() => void) | undefined;
let writing = Promise.resolve();
let closing: Promise<void> | undefined;

// Serialise token rotation and deletion so a pending refresh cannot undo logout.
function save(token?: string) {
  writing = writing.catch(() => undefined).then(() => token
    ? SecureStore.setItemAsync(key, token)
    : SecureStore.deleteItemAsync(key));
  return writing;
}

function watchSession(id: string) {
  const { auth } = getSupabase();
  const sync = () => {
    if (AppState.currentState === 'active') void auth.startAutoRefresh();
    else void auth.stopAutoRefresh();
  };
  const listener = AppState.addEventListener('change', sync);
  const { data } = auth.onAuthStateChange((event, session) => {
    if (!closing && event === 'TOKEN_REFRESHED' && session?.user.id === id) {
      void save(session.refresh_token).catch(() => void closeAccount());
    }
    if (event === 'SIGNED_OUT') void closeAccount();
  });
  detach = () => {
    listener.remove();
    data.subscription.unsubscribe();
    void auth.stopAutoRefresh();
  };
  sync();
}

export async function enterAccount(session: Session) {
  const client = getSupabase();
  const { details, ...profile } = await verifiedProfile(client, session);
  await save(session.refresh_token);
  await openAccount(profile, details);
  detach?.();
  watchSession(session.user.id);
}

export function closeAccount() {
  if (closing) return closing;
  const state = useAppStore.getState();
  if (!state.user?.authId) {
    state.logout();
    return Promise.resolve();
  }
  closing = (async () => {
    try {
      await save();
    } catch {
      Alert.alert('Belum bisa keluar', 'Penyimpanan sesi tidak dapat dibersihkan. Silakan coba lagi.');
      return;
    }
    detach?.();
    detach = undefined;
    state.logout();
    const { error } = await getSupabase().auth.signOut({ scope: 'local' }).catch(error => ({ error }));
    if (error) Alert.alert('Keluar di perangkat ini', 'Pencabutan sesi di server belum terkonfirmasi.');
  })().finally(() => { closing = undefined; });
  return closing;
}

export async function restoreAccount() {
  const cached = useAppStore.getState().user;
  if (cached && !cached.authId && cached.role !== 'admin') return;
  if (cached) useAppStore.getState().logout();
  const token = await SecureStore.getItemAsync(key);
  if (!token) return;
  const { data, error } = await getSupabase().auth.refreshSession({ refresh_token: token });
  if (error && (!error.status || error.status >= 500 || error.status === 429)) throw error;
  if (!data.session) return save();
  // Rotation has already happened even if fetching the profile fails.
  await save(data.session.refresh_token);
  await enterAccount(data.session);
}

export function forgetSession() {
  return save();
}
