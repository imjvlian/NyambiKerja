import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { demoAdsAvailable, showDemoAd } from '@/lib/demoAds';
import { clientFor } from '@/lib/media';
import { boostPurchaseError } from '@/utils/freelancerBoost';
import { useAppStore } from '@/store/useAppStore';
import { localKey } from '@/utils/environment';
import { applyPromo, promoState, type Promo, type PromoAction } from '@/utils/promo';

// Serialize refreshes and writes across tabs. Retry ambiguous responses with the same token.
let pending = Promise.resolve();
const messages: Record<string, string> = {
  'Daily limit': 'Batas iklan hari ini tercapai.',
  'Insufficient points': 'Poin belum cukup.',
  'Service required': 'Terbitkan layanan di Proyek freelance terlebih dahulu.',
  'Boost active': boostPurchaseError('Boost active'),
  'Verification required': boostPurchaseError('Verification required'),
  'Incomplete profile': boostPurchaseError('Incomplete profile'),
  'Portfolio required': boostPurchaseError('Portfolio required'),
};
function update(account: string, action?: PromoAction) {
  const result = pending.then(async () => {
    const key = localKey('demo-cv-v1-' + account);
    const saved = await AsyncStorage.getItem(key);
    const client = await clientFor(account);
    const params = {
      operation: action ?? 'read',
      request_key: Date.now() + '-' + Math.random().toString(36).slice(2),
      legacy: saved ? promoState(saved) : {},
    };
    for (let attempt = 0; attempt < 2; attempt++) {
      if (useAppStore.getState().user?.authId !== account) throw Error('Session changed');
      const { data, error, status } = await client.rpc('beta_promo', params);
      if (error) {
        if (!attempt && (!status || status >= 500)) continue;
        throw Error(error.message);
      }
      if (saved) await AsyncStorage.removeItem(key).catch(() => undefined);
      return { state: data as Promo, changed: !!action };
    }
    throw Error('Promo unavailable');
  });
  pending = result.then(() => undefined, () => undefined);
  return result;
}

export function usePromo() {
  const account = useAppStore(s => s.user?.role === 'job_seeker' ? s.user.authId : undefined);
  const [data, setData] = useState<{ account: string; state: Promo }>();
  const [working, setWorking] = useState(false);
  const active = useRef(false);
  const locked = useRef(false);
  const current = useCallback(() => active.current && useAppStore.getState().user?.authId === account, [account]);
  useFocusEffect(useCallback(() => {
    if (!demoAdsAvailable || !account) return;
    active.current = true;
    const refresh = () => {
      void update(account).then(({ state }) => {
        if (current()) setData({ account, state });
      }).catch(() => { if (current()) setData(undefined); });
    };
    refresh();
    const listener = AppState.addEventListener('change', value => { if (value === 'active') refresh(); });
    const timer = setInterval(refresh, 60000);
    return () => { active.current = false; listener.remove(); clearInterval(timer); };
  }, [account, current]));

  async function run(action: PromoAction) {
    if (!demoAdsAvailable || !account || !current() || locked.current) return false;
    locked.current = true;
    setWorking(true);
    try {
      if (action === 'earn') {
        const { state } = await update(account);
        if (!current()) return false;
        if (applyPromo(state, action) === state) {
          setData({ account, state });
          return false;
        }
        if (!await showDemoAd(current)) {
          if (current()) Alert.alert('Iklan belum selesai', 'Poin belum ditambahkan.');
          return false;
        }
      }
      if (useAppStore.getState().user?.authId !== account) return false;
      const { state, changed } = await update(account, action);
      if (current()) setData({ account, state });
      return changed && current();
    } catch (error) {
      const detail = error instanceof Error ? messages[error.message] : undefined;
      if (current() && action !== 'export') Alert.alert('Promo belum tersedia', detail ?? 'Periksa koneksi dan poin sebelum mencoba lagi.');
      return false;
    } finally {
      locked.current = false;
      setWorking(false);
    }
  }
  return { state: data && data.account === account ? data.state : undefined, working, run };
}
