import type { Wallet, WalletSession } from './wallet';
import { recordEntry } from './wallet.ts';
import { validWithdrawal } from './walletInput.ts';

export const rejectionReasons = ['Tujuan tidak valid', 'Data tujuan tidak sesuai', 'Pengajuan ganda'];

export interface Withdrawal {
  id: string;
  amount: number;
  target: string;
  createdAt: number;
  status: 'pending' | 'approved' | 'rejected';
  reason?: string;
  reviewedAt?: number;
}

export function requestWithdrawal(wallet: Wallet, amount: number, target: string, now = Date.now()) {
  if (!validWithdrawal(amount, target, wallet.balance)) return;
  return recordEntry(wallet, {
    kind: 'debit', status: 'pending', amount, description: 'Penarikan saldo', target,
  }, now);
}

// Admin has no active wallet. Read the same entries that owners see, without exposing their account keys.
export function withdrawalQueue(wallets: WalletSession['wallets']): Withdrawal[] {
  return Object.values(wallets).flatMap(wallet => wallet.transactions.flatMap(tx => {
    if (!tx.target || tx.kind !== 'debit' || !tx.status || !tx.createdAt) return [];
    const { id, target, amount, createdAt, status, reason, reviewedAt } = tx;
    return [{ id, target, amount, createdAt, status, reason, reviewedAt }];
  }));
}

export function resolveWithdrawal(wallets: WalletSession['wallets'], id: string, approve: boolean,
  reason?: string, now = Date.now()) {
  if (!approve && (!reason || !rejectionReasons.includes(reason))) return;
  const owners = Object.entries(wallets).filter(([, wallet]) => wallet.transactions.some(t => t.id === id));
  if (owners.length !== 1) return;
  const [key, wallet] = owners[0];
  const tx = wallet.transactions.find(t => t.id === id);
  if (!tx?.target || tx.kind !== 'debit' || tx.status !== 'pending') return;
  const balance = approve ? wallet.balance : wallet.balance + tx.amount;
  if (!Number.isSafeInteger(balance)) return;
  const status = approve ? 'approved' as const : 'rejected' as const;
  const transactions = wallet.transactions.map(t => t === tx
    ? { ...t, status, reason: approve ? undefined : reason, reviewedAt: now } : t);
  return { ...wallets, [key]: { ...wallet, balance, transactions } };
}
