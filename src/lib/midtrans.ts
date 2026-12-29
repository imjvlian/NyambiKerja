import { validCheckout } from '../../supabase/functions/nyambi-midtrans/payment';
import { getSupabase } from './supabase';
import { useAppStore } from '@/store/useAppStore';

export type PendingPayment = { id: string; amount: number; url: string };
export type PaymentState = 'paid' | 'failed' | 'pending';

function parseCheckout(data: PendingPayment): PendingPayment {
  if (!data?.id || !validCheckout(data.url) || !Number.isSafeInteger(data.amount)) throw Error('Checkout tidak valid');
  return data;
}

export async function paymentStatus(id: string): Promise<PaymentState> {
  const { data, error } = await getSupabase().functions.invoke('nyambi-midtrans', { body: { action: 'status', id } });
  if (error || !['paid', 'failed', 'pending'].includes(data?.state)) throw Error('Status tidak tersedia');
  return data.state;
}

export async function startCheckout(account: string, amount: number, token: string) {
  const { data, error } = await getSupabase().functions.invoke('nyambi-midtrans', {
    body: { action: 'create', amount, token },
  });
  if (error || !data?.url || useAppStore.getState().user?.authId !== account) throw Error('Checkout gagal');
  return parseCheckout({ id: data.id, amount, url: data.url });
}

export async function checkCheckout(): Promise<PendingPayment[]> {
  const { data, error } = await getSupabase().functions.invoke('nyambi-midtrans', { body: { action: 'refresh' } });
  if (error || !data) throw Error('Status tidak tersedia');
  return (data.payments ?? (data.pending ? [data.pending] : [])).map(parseCheckout);
}
