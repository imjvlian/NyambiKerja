import { useEffect, useRef, useState } from 'react';
import { useStoreHydrated } from '@/store/useAppStore';
import { forgetSession, restoreAccount } from '@/lib/accountSession';

let restoration: Promise<void> | undefined;

export function useSessionReady() {
  const hydrated = useStoreHydrated();
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);
  const busy = useRef(false);
  useEffect(() => {
    if (!hydrated) return;
    let live = true;
    restoration ??= restoreAccount().finally(() => { restoration = undefined; });
    restoration.then(() => { if (live) setStatus('ready'); })
      .catch(() => { if (live) setStatus('failed'); })
      .finally(() => { if (live) busy.current = false; });
    return () => { live = false; };
  }, [hydrated, attempt]);
  return {
    status,
    retry: () => {
      if (busy.current) return;
      busy.current = true;
      setStatus('loading');
      setAttempt(value => value + 1);
    },
    forget: () => {
      if (busy.current) return;
      busy.current = true;
      setStatus('loading');
      void forgetSession().then(() => setStatus('ready')).catch(() => setStatus('failed'))
        .finally(() => { busy.current = false; });
    },
  };
}
