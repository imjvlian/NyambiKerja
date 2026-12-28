import assert from 'node:assert/strict';
import test from 'node:test';
import { submitDelivery } from '../src/utils/deliveries.ts';
import { remainingRevisions, reviewDelivery } from '../src/utils/approvals.ts';

const ready = { status: 'active', completedSteps: [0, 1, 2], revisions: 1 };
const url = 'https://example.org/hasil';
const submitted = submitDelivery(ready, 'worker', url, 'Versi awal', 10);
const revise = { type: 'revise', reason: '  Ubah warna  ' };
const approve = { type: 'approve' };

test('revisi dan persetujuan hanya dari pemberi kerja atas hasil yang masih menunggu', () => {
  for (const action of [approve, revise]) {
    assert.equal(reviewDelivery(submitted, 'worker', action), submitted);
    assert.equal(reviewDelivery(ready, 'employer', action), ready);
    const empty = { ...ready, status: 'submitted' };
    assert.equal(reviewDelivery(empty, 'employer', action), empty);
  }
  for (const reason of [' ', 'a'.repeat(501)]) {
    assert.equal(reviewDelivery(submitted, 'employer', { ...revise, reason }), submitted);
  }
  const noRevisions = { ...submitted, revisions: 0 };
  assert.equal(reviewDelivery(noRevisions, 'employer', revise), noRevisions);
  assert.equal(reviewDelivery(noRevisions, 'employer', approve).status, 'completed');
});

test('revisi memakai kuota, hasil baru dapat disetujui dan kontrak selesai terkunci', () => {
  const requested = reviewDelivery(submitted, 'employer', revise, 20);
  assert.equal(requested.status, 'revision');
  assert.equal(requested.deliveries[0].revisionReason, 'Ubah warna');
  assert.equal(remainingRevisions(submitted), 1);
  assert.equal(remainingRevisions(requested), 0);
  assert.equal(reviewDelivery(requested, 'employer', approve), requested);
  const updated = submitDelivery(requested, 'worker', url, 'Warna baru', 30);
  assert.equal(updated.status, 'submitted');
  assert.equal(reviewDelivery(updated, 'employer', revise), updated);
  const completed = reviewDelivery(updated, 'employer', approve, 40);
  assert.equal(completed.status, 'completed');
  assert.deepEqual(completed.deliveries.map(item => item.reviewedAt), [20, 40]);
  assert.equal(reviewDelivery(completed, 'employer', approve), completed);
  assert.equal(submitDelivery(completed, 'worker', url, 'Duplikat'), completed);
});
