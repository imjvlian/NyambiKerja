import type { WalletTransaction } from '../types/index';
import type { Withdrawal } from './withdrawals';

export interface LedgerRow {
  account: string; id: string; kind: string; operation: string; delta: number; description: string;
  created: string; status: Withdrawal['status']; method?: string; destination?: string; reviewed?: string; reason?: string;
}

export function ledgerSnapshot(entries: LedgerRow[], account: string, admin: boolean) {
  const watchedAdIds: string[] = [];
  const transactions: WalletTransaction[] = [];
  const withdrawalRequests: Withdrawal[] = [];
  const seen = new Set<string>();
  let balance = 0;
  for (const row of entries) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    const date = new Date(row.created);
    const info = {
      id: row.id, amount: Math.abs(row.delta), createdAt: date.getTime(), reason: row.reason ?? undefined,
      status: row.status, reviewedAt: row.reviewed ? Date.parse(row.reviewed) : undefined,
    };
    if (admin && row.kind === 'withdraw' && row.destination) withdrawalRequests.push({ ...info, target: row.destination });
    if (admin || row.account !== account) continue;
    if (row.kind === 'ad') watchedAdIds.push(row.operation.slice(3));
    balance += row.delta;
    transactions.push({ ...info, kind: row.delta < 0 ? 'debit' : 'credit', description: row.description,
      refund: row.kind === 'refund',
      paymentRef: row.kind === 'topup' && row.operation?.startsWith('snap:') ? row.operation.slice(5) : undefined,
      target: row.destination ?? undefined, method: row.method ?? undefined, date: date.toLocaleDateString('id-ID'), balanceAfter: balance });
  }
  return { balance, watchedAdIds, transactions: transactions.reverse(), withdrawalRequests };
}
