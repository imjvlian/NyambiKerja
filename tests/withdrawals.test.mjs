import { buildNotices } from '../src/utils/notices.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyWallet, switchWallet, recordEntry } from '../src/utils/wallet.ts';
import { walletTotals } from '../src/utils/walletHistory.ts';
import { requestWithdrawal, resolveWithdrawal, withdrawalQueue } from '../src/utils/withdrawals.ts';

const worker = { role: 'job_seeker', email: 'demo@example.org' };
const admin = { role: 'admin', email: 'admin@example.org' };
const account = switchWallet({ ...emptyWallet(), wallets: {}, walletOwner: '' }, worker);
const initial = { ...account, ...recordEntry(account, { amount: 65000, kind: 'credit', description: 'Fixture' }, 1) };
const target = 'Bank BCA •••• 1234';
const amount = 50000;
const held = { ...initial, ...requestWithdrawal(initial, amount, target, 500) };
const archived = switchWallet(held, admin);
const [request] = withdrawalQueue(archived.wallets);

test('Saldo tersedia langsung dikurangi dan pengajuan lain tidak dapat memakai saldo tertahan', () => {
  assert.equal(held.balance, 15000);
  assert.equal(requestWithdrawal(held, 20000, target), undefined);
  assert.equal(requestWithdrawal(initial, amount, '123456789'), undefined);
  assert.deepEqual(walletTotals(held.transactions), { credit: 65000, debit: 0, held: amount });
  assert.equal(request.target, target);
  assert.equal(JSON.stringify(request).includes(worker.email), false);
});

test('Persetujuan tidak mendebit dua kali dan tetap ada setelah kembali ke akun asal', () => {
  const approved = resolveWithdrawal(archived.wallets, request.id, true);
  const next = switchWallet({ ...archived, wallets: approved }, worker);
  assert.equal(next.balance, held.balance);
  assert.equal(next.transactions[0].status, 'approved');
  assert.deepEqual(walletTotals(next.transactions), { credit: 65000, debit: amount, held: 0 });
  assert.equal(resolveWithdrawal(approved, request.id, false, 'Pengajuan ganda'), undefined);
});

test('Penolakan wajib beralasan, mengembalikan dana sekali tanpa menghapus top-up lain', () => {
  const topup = recordEntry(held, { amount: 20000, kind: 'credit', description: 'Isi saldo' });
  const { wallets } = switchWallet({ ...held, ...topup }, admin);
  assert.equal(resolveWithdrawal(wallets, request.id, false, ''), undefined);
  const refunded = resolveWithdrawal(wallets, request.id, false, 'Pengajuan ganda');
  assert.equal(refunded[held.walletOwner].balance, 85000);
  assert.equal(withdrawalQueue(refunded)[0].reason, 'Pengajuan ganda');
  assert.equal(resolveWithdrawal(refunded, request.id, false, 'Pengajuan ganda'), undefined);
  assert.deepEqual(walletTotals(refunded[held.walletOwner].transactions), { credit: 85000, debit: 0, held: 0 });
});

test('Saldo tertahan selalu dapat dikembalikan setelah transaksi lain', () => {
  assert.equal(recordEntry(held, {
    kind: 'credit', amount: Number.MAX_SAFE_INTEGER - held.balance, description: 'Demo',
  }), undefined);
});

test('Keputusan baru muncul di notifikasi tanpa menyertakan tujuan penarikan', () => {
  const source = { account: held.walletOwner, employer: false, threads: [], alerts: [], projects: [],
    submissions: [], examples: [], readIds: [], transactions: held.transactions };
  const [notice] = buildNotices(source);
  assert.equal(notice.href, '/(jobseeker)/wallet');
  const wallets = resolveWithdrawal(archived.wallets, request.id, false, 'Pengajuan ganda');
  const [decision] = buildNotices({ ...source, readIds: [notice.id], transactions: wallets[held.walletOwner].transactions });
  assert.equal(decision.unread, true);
  assert.match(decision.desc, /dikembalikan/);
  assert.equal(decision.desc.includes('1234'), false);
});
