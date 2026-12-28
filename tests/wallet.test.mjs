import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyWallet, switchWallet, recordEntry, rewardAd, settleGig, migrateWallet } from '../src/utils/wallet.ts';

const initial = { ...emptyWallet(), wallets: {}, walletOwner: '' };
const worker = { role: 'job_seeker', email: ' Demo@Example.org ' };
const company = { ...worker, role: 'employer' };
const unfunded = switchWallet(initial, worker);
const session = { ...unfunded, ...recordEntry(unfunded, { amount: 65000, kind: 'credit', description: 'Fixture' }) };
const credit = { amount: 10000, kind: 'credit', description: 'Demo' };

test('Saldo dan imbalan iklan bertahan setelah keluar dan terpisah antar akun serta peran', () => {
  const rewarded = { ...session, ...rewardAd(session, 'ad1', 100, 'Demo') };
  assert.equal(rewardAd(rewarded, 'ad1', 100, 'Demo'), undefined);
  const second = switchWallet(rewarded, { ...worker, email: 'other@example.org' });
  assert.equal(second.balance, 0);
  assert.equal(second.watchedAdIds.length, 0);
  const employer = switchWallet(second, company);
  assert.equal(employer.balance, 0);
  assert.equal(employer.transactions.reduce((total, item) =>
    total + (item.kind === 'credit' ? item.amount : -item.amount), 0), employer.balance);
  const guest = switchWallet(employer, null);
  assert.equal(guest.balance, 0);
  assert.deepEqual(switchWallet(JSON.parse(JSON.stringify(guest)), worker).transactions, rewarded.transactions);
});

test('Nominal harus bulat, positif dan saldo akhir aman', () => {
  for (const amount of [0, -1, 2.5, NaN, Infinity, Number.MAX_SAFE_INTEGER]) {
    assert.equal(recordEntry(session, { ...credit, amount }), undefined);
  }
  assert.equal(recordEntry(session, { ...credit, amount: 70000, kind: 'debit' }), undefined);
  const first = recordEntry(session, credit, 42);
  const second = recordEntry(first, credit, 42);
  assert.notEqual(second.transactions[0].id, first.transactions[0].id);
  assert.equal(first.transactions[0].balanceAfter, 75000);
});

test('Verifikasi membayar pemilik sekali saja dan penolakan tidak mengubah saldo', () => {
  const claim = { status: 'submitted', reward: 25000, title: 'Demo', proofUrl: 'demo' };
  const account = switchWallet({ ...session, gigClaims: { gig: claim } }, company);
  const employer = { ...account, ...recordEntry(account, { ...credit, amount: 50000 }) };
  const key = session.walletOwner;
  assert.equal(settleGig({ ...employer, balance: 1 }, key, 'gig', true), undefined);
  assert.equal(settleGig(employer, 'other', 'gig', true), undefined);
  const rejected = { ...employer, ...settleGig(employer, key, 'gig', false) };
  assert.equal(rejected.balance, employer.balance);
  assert.equal(rejected.wallets[key].balance, session.balance);
  assert.equal(settleGig(rejected, key, 'gig', true), undefined);
  const approved = { ...employer, ...settleGig(employer, key, 'gig', true) };
  assert.equal(approved.balance, employer.balance - 25000);
  assert.equal(switchWallet(approved, worker).balance, session.balance + 25000);
  assert.equal(settleGig(approved, key, 'gig', true), undefined);
});

test('Migrasi mempertahankan saldo pemilik aktif dan menghapus rincian rekening lama', () => {
  const transactions = [{ id: 'tx-10', description: 'Tarik ke 12345678', amount: 10000, kind: 'debit' }];
  const migrated = migrateWallet({ ...session, transactions, user: worker });
  assert.equal(migrated.balance, session.balance);
  assert.equal(migrated.walletOwner, session.walletOwner);
  assert.equal(JSON.stringify(migrated).includes('12345678'), false);
  assert.equal(migrateWallet({ ...session, user: null }).walletOwner, '');
});
