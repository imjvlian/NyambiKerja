import * as Linking from 'expo-linking';
import { validCheckout } from '../../supabase/functions/nyambi-midtrans/payment';
import { getSupabase } from './supabase';
import { useAppStore } from '@/store/useAppStore';

export type PendingPayment = { amount: number; url: string };

export async function openCheckout(url: string) {
  if (!validCheckout(url)) {
    throw Error('Alamat pembayaran tidak valid');
  }
  await Linking.openURL(url);
}

export async function startCheckout(account: string, amount: number, token: string) {
  const { data, error } = await getSupabase().functions.invoke('nyambi-midtrans', {
    body: { action: 'create', amount, token },
  });
  if (error || !data?.url || useAppStore.getState().user?.authId !== account) throw Error('Checkout gagal');
  await openCheckout(data.url);
}

export async function checkCheckout(): Promise<PendingPayment | undefined> {
  const { data, error } = await getSupabase().functions.invoke('nyambi-midtrans', { body: { action: 'refresh' } });
  if (error || !data) throw Error('Status tidak tersedia');
  return data.pending;
}
