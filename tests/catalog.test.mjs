import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyCatalog, publish, publicJobs, ownsJob, toggleListing } from '../src/utils/catalog.ts';

const now = new Date(2026, 11, 29).getTime();
const input = { id: '', salary: 12000, title: 'Staf', deadline: '2026-12-29' };
test('Terbit, edit dan tutup lowongan hanya oleh pemilik', () => {
  const state = publish({ ...emptyCatalog(), drafts: { a: {}, b: {} } }, 'a', input, now);
  assert.deepEqual(state.drafts, { a: undefined, b: {} });
  const [job] = publicJobs(state, [], now);
  assert.ok(ownsJob(state, 'a', job.id));
  assert.equal(publish(state, 'b', job, now), undefined);
  assert.equal(toggleListing(state, 'b', job, false, now), undefined);
  const edited = publish(state, 'a', { ...job, title: 'Baru' }, now + 1);
  assert.deepEqual(publicJobs(edited, [], now), [{ ...job, title: 'Baru' }]);
  const closed = toggleListing(state, 'a', job, false, now);
  assert.deepEqual(publicJobs(closed, [], now), []);
  assert.deepEqual(publicJobs(toggleListing(closed, 'a', job, true, now), [], now), [job]);
});
test('Deadline sampai akhir hari lokal', () => {
  const state = publish(emptyCatalog(), 'a', input, now);
  const tomorrow = now + 86400000;
  assert.equal(publicJobs(state, [], tomorrow - 1).length, 1);
  assert.deepEqual(publicJobs(state, [], tomorrow), []);
  assert.equal(publish(state, 'a', input, tomorrow), undefined);
});
