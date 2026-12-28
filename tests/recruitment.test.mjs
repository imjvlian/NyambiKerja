import assert from 'node:assert/strict';
import test from 'node:test';
import { advance, stageOf, timeline, applicationError, letterTemplate, updateLetter, historyFor } from '../src/utils/recruitment.ts';

test('riwayat per pelamar diurutkan dan dicari tanpa mengubah sumber', () => {
  const a = { owner: 'a', submittedAt: 1, company: 'Kafe', title: 'Kasir' };
  const list = [a, { ...a, submittedAt: 2, company: 'Hotel' }, { ...a, owner: 'b' }];
  assert.deepEqual(historyFor(list, 'a', 'KASIR'), [list[1], a]);
  assert.deepEqual(historyFor(list, 'a', 'kafe'), [a]);
  assert.deepEqual(historyFor(list, undefined), []);
});

test('contoh surat memakai profil dan draf terpisah per lowongan', () => {
  const letter = letterTemplate({ title: 'Barista', company: 'Kafe' }, 'Ayu', ['Latte art']);
  for (const term of ['Barista','Kafe','Ayu','Latte art']) assert.ok(letter.includes(term));
  const drafts = updateLetter({ b: 'draft' }, 'a', letter);
  assert.deepEqual(updateLetter(drafts, 'a', '  '), { b: 'draft' });
  assert.equal(drafts.a, letter);
});

test('lamaran cepat memeriksa identitas, duplikat, dan tenggat lokal', () => {
  const user = { name: 'Ayu', email: 'ayu@example.org', role: 'job_seeker' };
  const job = { deadline: '2026-01-02' };
  const now = new Date(2026, 0, 2, 23).getTime();
  assert.equal(applicationError(user, job, false, now), undefined);
  assert.ok(applicationError(null, job, false, now));
  assert.ok(applicationError(user, job, true, now));
  assert.ok(applicationError(user, job, false, now + 3600000));
});

const record = { id: 'a', submittedAt: 10, jobId: 'job-1', owner: 'ayu' };
const viewed = advance(record, { type: 'viewed' }, 'employer', 20);
test('hanya pelamar dapat menarik lamaran aktif dan proses tidak bisa dilanjutkan', () => {
  const action = { type: 'withdrawn' };
  assert.equal(advance(viewed, action, 'employer', 30), viewed);
  const closed = advance(viewed, action, 'job_seeker', 30);
  assert.equal(stageOf(closed), 'withdrawn');
  assert.equal(advance(closed, action, 'job_seeker', 40), closed);
  assert.equal(advance(closed, { type: 'rejected' }, 'employer', 40), closed);
});
test('lini masa memakai peristiwa aktual tanpa tahapan fiktif', () => {
  assert.equal(advance(record, { type: 'viewed' }, 'job_seeker', 20), record);
  assert.equal(advance(viewed, { type: 'viewed' }, 'employer', 30), viewed);
  const rejected = advance(viewed, { type: 'rejected' }, 'employer', 40);
  assert.equal(stageOf(rejected), 'rejected');
  assert.deepEqual(timeline(rejected).map(e => e.at), [10, 20, 40]);
  assert.equal(advance(rejected, { type: 'viewed' }, 'employer', 50), rejected);
});
