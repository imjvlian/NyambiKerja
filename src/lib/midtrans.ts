import { parseCheckout } from '@/utils/checkout';
import { clientFor } from './media';
import { useAppStore } from '@/store/useAppStore';

export type PendingPayment = { id: string; amount: number; url: string };
export type PaymentState = 'paid' | 'failed' | 'pending';

export async function paymentStatus(id: string): Promise<PaymentState> {
  const account = useAppStore.getState().user?.authId;
  if (!account) throw Error('Sesi berakhir');
  const client = await clientFor(account);
  const { data, error } = await client.functions.invoke('nyambi-midtrans', { body: { action: 'status', id } });
  if (useAppStore.getState().user?.authId !== account) throw Error('Sesi berubah');
  if (error || !['paid', 'failed', 'pending'].includes(data?.state)) throw Error('Status tidak tersedia');
  return data.state;
}

export async function startCheckout(account: string, amount: number, token: string) {
  const client = await clientFor(account);
  const { data, error } = await client.functions.invoke('nyambi-midtrans', {
    body: { action: 'create', amount, token },
  });
  if (error || !data?.url || useAppStore.getState().user?.authId !== account) throw Error('Checkout gagal');
  return parseCheckout({ id: data.id, amount, url: data.url });
}

export async function checkCheckout(account: string): Promise<PendingPayment[]> {
  const client = await clientFor(account);
  const { data, error } = await client.functions.invoke('nyambi-midtrans', { body: { action: 'refresh' } });
  if (useAppStore.getState().user?.authId !== account) throw Error('Sesi berubah');
  if (error || !data) throw Error('Status tidak tersedia');
  return (data.payments ?? (data.pending ? [data.pending] : [])).map(parseCheckout);
}
