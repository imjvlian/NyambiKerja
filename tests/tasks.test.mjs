import test from 'node:test';
import assert from 'node:assert/strict';
import { tasks, pendingProofs, publishTask, ownsGig } from '../src/utils/tasks.ts';

const input = { id: '', title: 'Uji', employerName: 'Tim', description: 'Deskripsi', platform: 'other', steps: ['Baca'], proofRequired: 'Foto', quota: 1, remainingQuota: 1, reward: 100, timeLimitMinutes: 15 };
const catalog = publishTask({}, 'a', input, 100, 10);
const id = catalog.tasks[0].gig.id;
const wallet = status => ({ gigClaims: { [id]: { status, deadlineAt: 20 } } });
const empty = { gigClaims: {} };

test('Kuota mengikuti klaim aktif dan arsip, dilepas saat ditolak atau kedaluwarsa', () => {
  assert.equal(tasks(catalog, [], {}, wallet('claimed'), 19)[0].remainingQuota, 0);
  for (const status of ['claimed', 'rejected', 'expired', 'submitted', 'verified']) {
    const [gig] = tasks(catalog, [], { b: wallet(status) }, empty, 20);
    assert.equal(gig.remainingQuota, ['submitted', 'verified'].includes(status) ? 0 : 1);
  }
});
test('Saldo publikasi, kepemilikan dan antrean bukti', () => {
  assert.equal(publishTask({}, 'a', input, 99, 10), undefined);
  assert.equal(ownsGig(catalog, 'b', id), false);
  const wallets = { c: wallet('submitted'), d: wallet('rejected') };
  assert.equal(pendingProofs(catalog, 'b', wallets).length, 0);
  assert.equal(pendingProofs(catalog, 'a', wallets)[0].worker, 'c');
});
