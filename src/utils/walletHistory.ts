import type { WalletTransaction } from '../types/index';

export const walletFilters = ['Semua', 'Masuk', 'Keluar', 'Menunggu', 'Ditolak'] as const;
export type WalletFilter = typeof walletFilters[number];
export const walletLabels = { approved: 'Berhasil', pending: 'Menunggu', rejected: 'Ditolak' };

export function walletTotals(items: WalletTransaction[]) {
  const totals = { credit: 0, debit: 0, held: 0 };
  for (const item of items) {
    // Returned holds are already excluded from spending.
    if (item.refund) continue;
    if (item.status === 'pending' && item.kind === 'debit') totals.held += item.amount;
    if (!item.status || item.status === 'approved') totals[item.kind] += item.amount;
  }
  return totals;
}

export function walletHistory(items: WalletTransaction[], filter: WalletFilter, query: string) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return items.filter(item => {
    const status = item.status ?? 'approved';
    if (filter === 'Masuk' && (item.refund || status !== 'approved' || item.kind !== 'credit')) return false;
    if (filter === 'Keluar' && (status !== 'approved' || item.kind !== 'debit')) return false;
    if (filter === 'Menunggu' && status !== 'pending') return false;
    if (filter === 'Ditolak' && status !== 'rejected') return false;
    if (!words.length) return true;
    const text = [item.id, item.paymentRef && 'NK-' + item.paymentRef, item.description, item.method, item.target, walletLabels[status]]
      .join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
}
