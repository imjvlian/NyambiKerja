import test from 'node:test';
import assert from 'node:assert/strict';
import { ledgerSnapshot } from '../src/utils/simLedger.ts';
import { walletHistory, walletTotals } from '../src/utils/walletHistory.ts';

const seed = {account:'worker',id:'1',created:'2026-12-01',kind:'seed',delta:65000,status:'approved'};
const debit = {...seed,id:'2',kind:'withdraw',delta:-20000,status:'rejected',destination:'DANA •••• 0000'};
const refund = {...seed,id:'3',kind:'refund',delta:20000};

test('Saldo simulasi memisahkan akun dan mengabaikan duplikat pengembalian', () => {
  const state = ledgerSnapshot([seed,debit,refund,refund,{...seed,id:'4',account:'other'}],'worker',false);
  assert.equal(state.balance,65000);
  assert.deepEqual(walletTotals(state.transactions), { credit: 65000, debit: 0, held: 0 });
  assert.deepEqual(walletHistory(state.transactions, 'Masuk', '').map(t => t.id), ['1']);
  assert.equal(walletHistory(state.transactions, 'Semua', '').length, 3);
  assert.deepEqual(state.transactions.map(t=>t.balanceAfter),[65000,45000,65000]);
  assert.deepEqual(state.withdrawalRequests,[]);
});

test('Riwayat dapat dicari dengan referensi pesanan dan nomor pendek Midtrans', () => {
  const { transactions } = ledgerSnapshot([{ ...seed, kind: 'topup', operation: 'snap:abc-123456' }], 'worker', false);
  for (const query of ['NK-abc-123456', '123456']) assert.equal(walletHistory(transactions, 'Masuk', query).length, 1);
});

test('Antrean admin hanya memuat pengajuan, tanpa mencampur saldo pengguna', () => {
  const state = ledgerSnapshot([seed,debit,refund],'admin',true);
  assert.equal(state.balance,0);
  assert.equal(state.withdrawalRequests.length,1);
  assert.equal(state.withdrawalRequests[0].amount,20000);
});
