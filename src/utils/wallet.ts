import type { AppUser, GigClaim, WalletTransaction } from '../types/index';
import { ownerKey } from './projects.ts';

export interface Wallet {
  balance: number;
  transactions: WalletTransaction[];
  watchedAdIds: string[];
  claimedGigIds: string[];
  gigClaims: Record<string, GigClaim>;
}

export interface WalletSession extends Wallet {
  walletOwner: string;
  wallets: Record<string, Wallet>;
}

export function emptyWallet(): Wallet {
  return { balance: 0, transactions: [], watchedAdIds: [], claimedGigIds: [], gigClaims: {} };
}

// Only the active wallet lives at the top level. Archive it before switching sessions.
export function switchWallet(state: WalletSession, user: AppUser | null): WalletSession {
  const { balance, transactions, watchedAdIds, claimedGigIds, gigClaims } = state;
  const wallets = { ...state.wallets };
  if (state.walletOwner) wallets[state.walletOwner] = { balance, transactions, watchedAdIds, claimedGigIds, gigClaims };
  if (!user || user.role === 'admin') return { ...emptyWallet(), walletOwner: '', wallets };
  const walletOwner = ownerKey(user);
  const wallet = wallets[walletOwner] ?? emptyWallet();
  delete wallets[walletOwner];
  return { ...wallet, walletOwner, wallets };
}

export function migrateWallet(state: Wallet & { user: AppUser | null }): WalletSession {
  const user = state.user;
  if (!user || user.role === 'admin') return { ...emptyWallet(), wallets: {}, walletOwner: '' };
  const transactions = state.transactions.map(tx =>
    tx.kind === 'debit' && !tx.id.startsWith('seed-') ? { ...tx, description: 'Penarikan lama' } : tx);
  // Old claims and ad history were global. Only a signed-in worker can own them.
  return {
    ...emptyWallet(), balance: state.balance, transactions, wallets: {}, walletOwner: ownerKey(user),
    ...(user.role === 'job_seeker' ? {
      watchedAdIds: state.watchedAdIds, claimedGigIds: state.claimedGigIds, gigClaims: state.gigClaims,
    } : {}),
  };
}

export function recordEntry(wallet: Wallet, entry: Pick<WalletTransaction, 'amount' | 'kind' | 'description' | 'target' | 'method' | 'status'>,
  now = Date.now()) {
  const { amount, kind } = entry;
  if (!Number.isSafeInteger(amount) || amount <= 0) return;
  const balance = wallet.balance + (kind === 'credit' ? amount : -amount);
  if (!Number.isSafeInteger(balance) || balance < 0) return;
  // Even after a credit, every held withdrawal must remain refundable.
  const held = wallet.transactions.reduce((sum, tx) => sum + (tx.status === 'pending' ? tx.amount : 0), 0);
  if (!Number.isSafeInteger(balance + held)) return;
  const tx: WalletTransaction = {
    status: 'approved', ...entry, id: 'tx-' + now + '-' + wallet.transactions.length + '-' + Math.random().toString(36).slice(2, 10),
    createdAt: now, date: new Date(now).toLocaleDateString('id-ID'), balanceAfter: balance,
  };
  return { balance, transactions: [tx, ...wallet.transactions] };
}

export function rewardAd(wallet: Wallet, adId: string, points: number, title: string) {
  if (wallet.watchedAdIds.includes(adId)) return;
  const credit = recordEntry(wallet, { kind: 'credit', amount: points, description: 'Tugas iklan · ' + title });
  if (credit) return { ...credit, watchedAdIds: [...wallet.watchedAdIds, adId] };
}

export function settleGig(state: WalletSession, worker: string, gigId: string, approved: boolean) {
  const wallet = state.wallets[worker];
  const claim = wallet?.gigClaims[gigId];
  if (!worker.startsWith('job_seeker/') || claim?.status !== 'submitted' || !claim.proofUrl) return;
  const credit = approved && recordEntry(wallet, {
    kind: 'credit', amount: claim.reward, description: 'Pekerjaan sampingan · ' + claim.title,
  });
  if (approved && !credit) return;
  const charge = approved && recordEntry(state, {
    kind: 'debit', amount: claim.reward, description: 'Pembayaran tugas · ' + claim.title,
  });
  if (approved && !charge) return;
  const next: GigClaim = { ...claim, status: approved ? 'verified' : 'rejected' };
  const updated = { ...wallet, ...credit, gigClaims: { ...wallet.gigClaims, [gigId]: next } };
  return { ...charge, wallets: { ...state.wallets, [worker]: updated } };
}
