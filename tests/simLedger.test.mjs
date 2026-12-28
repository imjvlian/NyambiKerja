import test from 'node:test';
import assert from 'node:assert/strict';
import { ledgerSnapshot } from '../src/utils/simLedger.ts';

const seed = {account:'worker',id:'1',created:'2026-12-01',kind:'seed',delta:65000,status:'approved'};
const debit = {...seed,id:'2',kind:'withdraw',delta:-20000,status:'rejected',destination:'DANA •••• 0000'};
const refund = {...seed,id:'3',kind:'refund',delta:20000};

test('Saldo simulasi memisahkan akun dan mengabaikan duplikat pengembalian', () => {
  const state = ledgerSnapshot([seed,debit,refund,refund,{...seed,id:'4',account:'other'}],'worker',false);
  assert.equal(state.balance,65000);
  assert.deepEqual(state.transactions.map(t=>t.balanceAfter),[65000,45000,65000]);
  assert.deepEqual(state.withdrawalRequests,[]);
});

test('Antrean admin hanya memuat pengajuan, tanpa mencampur saldo pengguna', () => {
  const state = ledgerSnapshot([seed,debit,refund],'admin',true);
  assert.equal(state.balance,0);
  assert.equal(state.withdrawalRequests.length,1);
  assert.equal(state.withdrawalRequests[0].amount,20000);
});
