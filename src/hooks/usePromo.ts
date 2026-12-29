import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { demoAdsAvailable, showDemoAd } from '@/lib/demoAds';
import { useAppStore } from '@/store/useAppStore';
import { localKey } from '@/utils/environment';
import { applyPromo, dailyLimit, promoState, type Promo, type PromoAction } from '@/utils/promo';

// Serialize read-modify-write across route instances. Only the demo PDF theme accepts credits.
let pending = Promise.resolve();
function update(account: string, action?: PromoAction) {
  const result = pending.then(async () => {
    const key = localKey('demo-cv-v1-' + account);
    const before = promoState(await AsyncStorage.getItem(key));
    if (useAppStore.getState().user?.authId !== account) throw Error('Session changed');
    const after = action ? applyPromo(before, action) : before;
    if (after !== before) await AsyncStorage.setItem(key, JSON.stringify(after));
    return { state: after, changed: after !== before };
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
        if (state.views >= dailyLimit || !current()) return false;
        if (!await showDemoAd(current)) {
          if (current()) Alert.alert('Iklan belum selesai', 'Poin belum ditambahkan.');
          return false;
        }
      }
      if (useAppStore.getState().user?.authId !== account) return false;
      const { state, changed } = await update(account, action);
      if (current()) setData({ account, state });
      return changed;
    } catch {
      if (current() && action !== 'export') Alert.alert('Promo belum tersedia', 'Coba lagi nanti.');
      return false;
    } finally {
      locked.current = false;
      setWorking(false);
    }
  }
  return { state: data && data.account === account ? data.state : undefined, working, run };
}
