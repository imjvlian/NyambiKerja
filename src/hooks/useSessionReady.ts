import { useEffect, useState } from 'react';
import { useStoreHydrated } from '@/store/useAppStore';
import { forgetSession, restoreAccount } from '@/lib/accountSession';

let restoration: Promise<void> | undefined;

export function useSessionReady() {
  const hydrated = useStoreHydrated();
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!hydrated) return;
    let live = true;
    restoration ??= restoreAccount().finally(() => { restoration = undefined; });
    restoration.then(() => { if (live) setStatus('ready'); })
      .catch(() => { if (live) setStatus('failed'); });
    return () => { live = false; };
  }, [hydrated, attempt]);
  return {
    status,
    retry: () => { setStatus('loading'); setAttempt(value => value + 1); },
    forget: () => {
      setStatus('loading');
      void forgetSession().then(() => setStatus('ready')).catch(() => setStatus('failed'));
    },
  };
}
