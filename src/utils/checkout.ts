import { validCheckout } from '../../supabase/functions/nyambi-midtrans/payment.ts';

export function parseCheckout(data: { id: string; amount: number; url: string }) {
  if (typeof data?.id !== 'string' || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(data.id)
      || !validCheckout(data.url) || !Number.isSafeInteger(data.amount)
      || data.amount < 10000 || data.amount > 10000000) throw Error('Checkout tidak valid');
  return { id: data.id, amount: data.amount, url: data.url };
}
