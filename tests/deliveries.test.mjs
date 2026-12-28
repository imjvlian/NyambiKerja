import assert from 'node:assert/strict';
import test from 'node:test';
import { submitDelivery, validDeliveryUrl } from '../src/utils/deliveries.ts';

const ready = Object.freeze({ status: 'active', completedSteps: [0, 1, 2], revisions: 1 });
const url = 'https://example.org/hasil?q=contoh';

test('penyerahan pertama memerlukan semua tahapan, tautan HTTPS dan catatan', () => {
  const partial = { ...ready, completedSteps: [0, 2] };
  assert.equal(submitDelivery(partial, 'worker', url, 'Draf'), partial);
  for (const invalid of ['http://example.org', 'https://', 'https:///file', 'https://a b.id', 'https://user:pass@example.org', 'javascript:void(0)']) {
    assert.equal(validDeliveryUrl(invalid), false);
    assert.equal(submitDelivery(ready, 'worker', invalid, 'Draf'), ready);
  }
  assert.equal(submitDelivery(ready, 'worker', url, '   '), ready);
  assert.equal(submitDelivery(ready, 'worker', url, 'a'.repeat(501)), ready);
  assert.equal(submitDelivery(ready, 'employer', url, 'Draf'), ready);
});

test('penyerahan terkunci sampai ada permintaan revisi dan menyimpan versi sebelumnya', () => {
  const submitted = submitDelivery(ready, 'worker', ' ' + url, ' Draf ', 42);
  assert.equal(submitted.status, 'submitted');
  assert.deepEqual(submitted.deliveries, [{ url, note: 'Draf', submittedAt: 42 }]);
  assert.equal(submitDelivery(submitted, 'worker', url, 'Duplikat'), submitted);
  const revision = { ...submitted, status: 'revision', deliveries: [{ ...submitted.deliveries[0], revisionReason: 'Ganti logo' }] };
  const updated = submitDelivery(revision, 'worker', url, 'Logo baru', 55);
  assert.equal(updated.deliveries.length, 2);
  assert.equal(updated.deliveries[0].revisionReason, 'Ganti logo');
  assert.equal(revision.deliveries.length, 1);
});
