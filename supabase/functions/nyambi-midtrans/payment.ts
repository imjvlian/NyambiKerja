export function validCheckout(value: unknown): value is string {
  return typeof value === 'string' &&
    /^https:\/\/app\.sandbox\.midtrans\.com\/snap\/(?:v[12]\/vtweb|v[34]\/redirection)\/[\w-]+$/.test(value);
}

export function paymentState(order: { id: string; amount: number }, status: Record<string, unknown>) {
  if (status.order_id !== 'NK-' + order.id || status.currency !== 'IDR' ||
      !new RegExp('^' + order.amount + '(?:\\.00)?$').test(String(status.gross_amount)) ||
      typeof status.transaction_id !== 'string' || !status.transaction_id) throw Error('Order mismatch');
  const state = status.transaction_status;
  if (['deny', 'cancel', 'expire', 'failure'].includes(String(state))) return 'failed';
  if (String(status.status_code) !== '200') return 'pending';
  if (status.fraud_status !== undefined && status.fraud_status !== 'accept') return 'pending';
  return state === 'settlement' || (state === 'capture' && status.fraud_status === 'accept') ? 'paid' : 'pending';
}
