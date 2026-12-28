import WalletScreen from './WalletScreen';
import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { WalletForm } from './WalletForm';

export function WalletAction({ mode }: { mode: 'topup' | 'withdraw' }) {
  const [visible, setVisible] = useState(false);
  useFocusEffect(useCallback(() => {
    setVisible(true);
    return () => setVisible(false);
  }, []));
  if (!visible) return null;
  return (
    <>
      <WalletScreen />
      <WalletForm mode={mode} onClose={() => {
        setVisible(false);
        router.replace(mode === 'topup' ? '/(employer)/wallet' : '/(jobseeker)/wallet');
      }} />
    </>
  );
}
