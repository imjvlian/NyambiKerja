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
const expired = new Set([
  'session_expired', 'session_not_found', 'refresh_token_not_found',
  'refresh_token_already_used', 'user_not_found', 'user_banned',
]);

// Serialise token rotation and deletion so a pending refresh cannot undo logout.
function save(token?: string) {
  writing = writing.catch(() => undefined).then(() => token
    ? SecureStore.setItemAsync(key, token)
    : SecureStore.deleteItemAsync(key));
  return writing;
}

function watchSession(id: string) {
  const { auth } = getSupabase();
  let live = true;
  const current = () => live && !closing && useAppStore.getState().user?.authId === id;
  const sync = () => {
    if (!live) return;
    if (AppState.currentState === 'active') void auth.startAutoRefresh();
    else void auth.stopAutoRefresh();
  };
  const listener = AppState.addEventListener('change', sync);
  const { data } = auth.onAuthStateChange((event, session) => {
    if (!current()) return;
    if (event === 'TOKEN_REFRESHED' && session?.user.id === id) {
      void save(session.refresh_token).catch(() => { if (current()) void closeAccount(); });
    }
    if (event === 'SIGNED_OUT') {
      // Supabase already ended this session. Never leave private screens open.
      stopWatching();
      useAppStore.getState().logout();
      void save().catch(() => Alert.alert('Sesi di perangkat belum dapat dibersihkan.'));
      Alert.alert('Sesi berakhir', 'Masuk kembali untuk melanjutkan.');
    }
  });
  detach = () => {
    live = false;
    listener.remove();
    data.subscription.unsubscribe();
    void auth.stopAutoRefresh();
  };
  sync();
}

function stopWatching() {
  detach?.();
  detach = undefined;
}

async function activate(session: Session, restored: boolean) {
  if (closing) await closing;
  const client = getSupabase();
  const { details, ...profile } = await verifiedProfile(client, session);
  // Another sign-in may have completed while the profile was loading.
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  if (closing || !data.session || data.session.user.id !== profile.authId) throw Error('Session changed');
  if (!restored || data.session.refresh_token !== session.refresh_token) await save(data.session.refresh_token);
  stopWatching();
  await openAccount(profile, details);
  watchSession(session.user.id);
}

export function enterAccount(session: Session) {
  return activate(session, false);
}

async function signOutLocal() {
  try {
    const { error } = await getSupabase().auth.signOut({ scope: 'local' });
    if (error) throw error;
  } catch {
    Alert.alert('Keluar di perangkat ini', 'Pencabutan sesi di server belum terkonfirmasi.');
  }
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
    stopWatching();
    state.logout();
    await signOutLocal();
  })().finally(() => { closing = undefined; });
  return closing;
}

export async function restoreAccount() {
  if (closing) await closing;
  const cached = useAppStore.getState().user;
  if (cached?.authId && detach) return;
  stopWatching();
  if (cached) useAppStore.getState().logout();
  const token = await SecureStore.getItemAsync(key);
  if (!token) return;
  const { data, error } = await getSupabase().auth.refreshSession({ refresh_token: token });
  // A timeout, rate limit or configuration error is not proof of expiration.
  if (error) {
    if (error.code && expired.has(error.code)) return save();
    throw error;
  }
  if (!data.session) throw Error('Missing session');
  // Rotation has already happened even if fetching the profile fails.
  await save(data.session.refresh_token);
  await activate(data.session, true);
}

export async function forgetSession() {
  await save();
  stopWatching();
  // The SDK may hold a session even if profile loading failed during startup.
  await signOutLocal();
}
