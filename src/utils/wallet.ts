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

function seedFor(user: AppUser): Pick<Wallet, 'balance' | 'transactions'> {
  if (user.role === 'admin') {
    return { balance: 0, transactions: [] };
  }
  if (user.role === 'employer') {
    return {
      balance: 12500000,
      transactions: [
        { id: 'seed-e1', amount: 5000000, description: 'Pengisian saldo perusahaan', date: '25 Des 2026', kind: 'credit' },
        { id: 'seed-e2', amount: 200000, description: 'Bayar pekerjaan sampingan (batch)', date: '24 Des 2026', kind: 'debit' },
        { id: 'seed-e0', amount: 7700000, description: 'Saldo awal simulasi', date: '23 Des 2026', kind: 'credit' },
      ],
    };
  }
  return {
    balance: 65000,
    transactions: [
      { id: 'seed-s1', amount: 50000, description: 'Gaji Mobile App Developer', date: '20 Des 2026', kind: 'credit' },
      { id: 'seed-s2', amount: 15000, description: 'Pekerjaan sampingan: mengikuti Instagram', date: '19 Des 2026', kind: 'credit' },
    ],
  };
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
  const wallet = wallets[walletOwner] ?? { ...emptyWallet(), ...seedFor(user) };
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
