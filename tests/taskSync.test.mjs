import test from 'node:test';
import assert from 'node:assert/strict';
import { taskSnapshot } from '../src/utils/taskSync.ts';

const data = {
  tasks: [{ id: 't', employer: 'firm', active: true, remaining: 1, payload: { title: 'Tugas', reward: 50, quota: 2 } }],
  claims: [{ task_id: 't', worker: 'worker', started: '2026-01-01', deadline: '2026-01-02', status: 'submitted', proof: 'asset' }],
  payments: [],
};

test('Kuota server tidak dikurangi lagi ketika pekerja punya klaim', () => {
  const state = taskSnapshot(data, 'worker', 'account', 0, []);
  assert.equal(state.tasks[0].gig.remainingQuota, 1);
  assert.equal(state.gigClaims.t.proofId, 'asset');
  assert.deepEqual(state.proofs, []);
  const employer = taskSnapshot(data, 'firm', 'employer/firm', 100, []);
  assert.equal(employer.tasks[0].owner, 'employer/firm');
  assert.equal(employer.proofs[0].claim.proofId, 'asset');
  assert.deepEqual(employer.claimedGigIds, []);
});

test('Sinkronisasi ulang satu pembayaran tidak mendebit atau mengkredit dua kali', () => {
  const paid = { ...data, payments: [{ task_id: 't', worker: 'worker', amount: 50, paid_at: '2026-01-02' }] };
  for (const [account, expected] of [['firm',50], ['worker',150]]) {
    const first = taskSnapshot(paid, account, account, 100, []);
    const second = taskSnapshot(paid, account, account, first.balance, first.transactions);
    assert.equal(second.balance, expected);
    assert.equal(second.transactions.length, 1);
  }
});
