import assert from 'node:assert/strict';
import test from 'node:test';
import { availableReaches, buyBoost } from '../src/utils/boost.ts';
import { emptyCatalog } from '../src/utils/catalog.ts';
import { emptyWallet } from '../src/utils/wallet.ts';

const now = new Date(2026, 0, 1, 8).getTime();
const job = { id: 'local-a', location: 'Jakarta', title: 'Staf', deadline: '2026-01-15' };
const owner = 'employer/a';
const catalog = { ...emptyCatalog(), listings: [{ owner, job }] };
const state = { ...emptyWallet(), balance: 100000, catalog, user: { role: 'employer' }, walletOwner: owner, boostedEntries: [] };
const buy = (changes = {}, reach = 'city', plan = 'boost-3', time = now) =>
  buyBoost({ ...state, ...changes }, job.id, reach, plan, time);

test('Boost memotong saldo sesuai jangkauan dan mencatat satu transaksi', () => {
  for (const [reach, amount] of [['city', 15000], ['nearby', 20000], ['national', 25000]]) {
    const result = buy({}, reach);
    assert.equal(result.balance, state.balance - amount);
    assert.equal(result.transactions.length, 1);
    assert.equal(result.transactions[0].kind, 'debit');
    assert.equal(result.transactions[0].amount, amount);
    assert.deepEqual(result.boostedEntries, [{ jobId: job.id, reach, expiresAt: now + 3 * 86400000 }]);
  }
});

test('Boost menolak pembayaran ganda hingga paket berakhir', () => {
  const result = buy();
  const end = result.boostedEntries[0].expiresAt;
  assert.equal(buy(result, 'national', 'boost-3', end - 1), undefined);
  const next = buy(result, 'national', 'boost-3', end);
  assert.equal(next.boostedEntries.length, 1);
  assert.equal(next.balance, 60000);
  assert.equal(buy({ boostedEntries: [{ jobId: job.id, reach: 'city' }] }).boostedEntries.length, 1);
});

test('Boost memeriksa saldo, pemilik, peran, status, jangkauan dan durasi', () => {
  assert.equal(buy({ balance: 14999 }), undefined);
  assert.equal(buy({ walletOwner: 'employer/b' }), undefined);
  assert.equal(buy({ user: { role: 'job_seeker' } }), undefined);
  assert.equal(buy({ catalog: { ...catalog, hidden: [job.id] } }), undefined);
  assert.equal(buy({}, 'other'), undefined);
  assert.equal(buy({}, 'city', 'invalid'), undefined);
  assert.equal(buy({ balance: 200000 }, 'national', 'boost-30'), undefined);
  assert.deepEqual(availableReaches({ location: 'Remote' }), ['national']);
  assert.deepEqual(availableReaches({ location: 'Banjarmasin' }), ['national', 'city']);
  assert.equal(state.transactions.length, 0);
});

test('Lowongan remote hanya menawarkan jangkauan nasional', () => {
  assert.deepEqual(availableReaches({ ...job, workMode: 'Remote' }), ['national']);
});
