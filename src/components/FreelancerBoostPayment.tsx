import { useRef, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { clientFor } from '@/lib/media';
import { refreshWallet, useAppStore } from '@/store/useAppStore';
import { boostPurchaseError, boostQuote, type FreelancerPlan } from '@/utils/freelancerBoost';
import { formatRupiah } from '@/utils/format';

export type BoostReceipt = {
  plan_name: string;
  expires_at: string;
  price: number;
};

type Props = {
  plan: FreelancerPlan;
  eligible: boolean;
  profileReady: boolean;
  balance?: number;
  onRefresh: () => void;
  onPaid: (receipt: BoostReceipt) => void;
  busy: boolean;
  setBusy: (value: boolean) => void;
};

export function FreelancerBoostPayment({ plan, eligible, profileReady, balance, onRefresh, onPaid, busy, setBusy }: Props) {
  const account = useAppStore(s => s.user?.authId);
  const [message, setMessage] = useState('');
  const locked = useRef(false);
  const request = useRef('');
  const { remaining } = boostQuote(plan, balance);

  async function pay() {
    if (locked.current || !account || !eligible || remaining === undefined) return;
    const state = useAppStore.getState();
    if (state.user?.authId !== account) return;
    if (state.walletSync !== 'ready' || state.balance !== balance) {
      setMessage('Periksa kembali saldo sebelum melanjutkan.');
      void refreshWallet();
      return;
    }
    locked.current = true;
    setBusy(true);
    setMessage('');
    request.current ||= Date.now() + '-' + Math.random().toString(36).slice(2);
    try {
      const client = await clientFor(account);
      const { data, error } = await client.rpc('buy_freelancer_boost', {
        request_key: request.current, package_id: plan.id, expected_price: plan.price, expected_days: plan.days,
      }).single<BoostReceipt>();
      if (useAppStore.getState().user?.authId !== account) return;
      if (error || !data) {
        setMessage(boostPurchaseError(error?.message));
        return;
      }
      onPaid(data);
    } catch {
      setMessage(boostPurchaseError());
    } finally {
      if (useAppStore.getState().user?.authId === account) void refreshWallet();
      locked.current = false;
      setBusy(false);
    }
  }

  function confirm() {
    if (remaining === undefined || busy || !eligible) return;
    Alert.alert('Konfirmasi Boost Freelancer',
      plan.name + ' · ' + plan.days + ' hari\nSaldo dipotong ' + formatRupiah(plan.price) +
      '. Sisa saldo ' + formatRupiah(remaining) + '.\n\nSimulasi. Boost langsung aktif meski belum ada layanan terbit.',
      [{ text: 'Batal', style: 'cancel' }, { text: 'Bayar', onPress: () => void pay() }]);
  }

  return (
    <View className="gap-3">
      <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">
        Pembayaran menggunakan saldo simulasi.
      </Text>
      {!!message && (
        <View className="gap-2">
          <Text accessibilityRole="alert" className="text-sm text-red-700 dark:text-red-300">{message}</Text>
          <Button variant="outline" title="Periksa status" onPress={onRefresh} />
        </View>
      )}
      {!eligible ? (
        <Button variant="outline" title={profileReady ? 'Tambah portofolio' : 'Lengkapi profil'}
          onPress={() => router.push(profileReady ? '/(jobseeker)/portfolio/upload' : '/(jobseeker)/edit-profile')} />
      ) : balance !== undefined && remaining === undefined ? (
        <Button title="Buka dompet" onPress={() => router.push('/(jobseeker)/wallet')} />
      ) : balance !== undefined && !message ? (
        <Button title={busy ? 'Memproses…' : 'Konfirmasi pembayaran'} onPress={confirm} disabled={busy || !account} />
      ) : null}
    </View>
  );
}
