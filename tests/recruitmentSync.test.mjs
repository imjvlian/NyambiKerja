import assert from 'node:assert/strict';
import test from 'node:test';
import { listing, mergeListing, submission } from '../src/utils/recruitmentSync.ts';

const row = { id: 'one', employer: 'owner', published: '2026-01-01', payload: { id: 'bad', title: 'QA' }, active: false };
const record = { id: 'two', applicant: 'worker', job_id: 'one', submitted: '2026-01-02', cv_path: 'worker/copy.pdf',
  payload: { owner: 'bad', events: [{ stage: 'viewed' }] } };

test('ID dan pemilik mengikuti kolom server, bukan data formulir', () => {
  assert.equal(listing(row, 'owner', 'wallet').owner, 'wallet');
  assert.equal(listing(row, 'other', 'wallet').owner, 'owner');
  assert.equal(listing(row, 'owner', 'wallet').job.id, 'one');
  assert.equal(submission(record).owner, 'worker');
  assert.equal(submission(record).cvPath, 'worker/copy.pdf');
});

test('Perubahan publikasi mempertahankan draf, pembuatan menghapus draf pemilik saja', () => {
  const catalog = { listings: [], hidden: [], drafts: { wallet: 1, other: 2 } };
  const created = mergeListing(catalog, row, 'owner', 'wallet', true);
  assert.deepEqual(created.hidden, ['one']);
  assert.equal(created.drafts.wallet, undefined);
  assert.equal(created.drafts.other, 2);
  const updated = mergeListing({ ...created, drafts: catalog.drafts }, { ...row, active: true }, 'owner', 'wallet', false);
  assert.deepEqual(updated.hidden, []);
  assert.equal(updated.listings.length, 1);
  assert.deepEqual(updated.drafts, catalog.drafts);
});

test('Pengingat tetap berlaku sampai ada perubahan status pada lamaran yang sama', () => {
  const previous = { ...submission(record), reminderId: 'reminder' };
  assert.equal(submission(record, previous).reminderId, 'reminder');
  assert.equal(submission({ ...record, id: 'another' }, previous).reminderId, undefined);
  assert.equal(submission({ ...record, payload: { events: [...record.payload.events, { stage: 'rejected' }] } }, previous).reminderId, undefined);
});
