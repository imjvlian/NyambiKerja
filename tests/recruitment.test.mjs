import assert from 'node:assert/strict';
import test from 'node:test';
import { reminderTime, upcomingInterviews, isClosed, offerError } from '../src/utils/recruitment.ts';
import { parseSchedule, advance, stageOf, timeline, applicationError, letterTemplate, updateLetter, historyFor } from '../src/utils/recruitment.ts';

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

const invite = { type: 'invited', interview: { at: 10000000, venue: 'Kantor' } };
const invited = advance(viewed, invite, 'employer', 30);
const confirmed = advance(invited, { type: 'confirmed' }, 'job_seeker', 40);
const offer = { salary: 5000000, startDate: '01/01/2030', terms: ' Lima hari kerja ' };
const proposal = { type: 'offered', offer };
test('penawaran hanya dapat dibuat perekrut dengan gaji dan tanggal mulai valid', () => {
  assert.equal(advance(viewed, proposal, 'job_seeker', 50), viewed);
  assert.equal(advance(record, proposal, 'employer', 50), record);
  assert.equal(advance(invited, proposal, 'employer', 50), invited);
  assert.ok(offerError({ ...offer, salary: 0 }, 50));
  assert.ok(offerError({ ...offer, startDate: '30/02/2030' }, 50));
  assert.ok(offerError(offer, new Date(2030, 0, 2).getTime()));
  const sent = advance({ ...confirmed, reminderId: 'one' }, proposal, 'employer', 50);
  assert.equal(sent.reminderId, undefined);
  assert.equal(sent.offer.terms, 'Lima hari kerja');
  assert.equal(stageOf(sent), 'offered');
});
test('pelamar memutuskan sekali dan keputusan tetap tercatat', () => {
  const sent = advance(viewed, proposal, 'employer', 50);
  assert.equal(advance(sent, proposal, 'employer', 60), sent);
  assert.equal(advance(sent, { type: 'hired' }, 'employer', 60), sent);
  for (const type of ['hired', 'refused']) {
    const done = advance(sent, { type }, 'job_seeker', 60);
    assert.ok(isClosed(done));
    assert.equal(stageOf(done), type);
    assert.equal(advance(done, { type: 'withdrawn' }, 'job_seeker', 70), done);
    assert.equal(advance(done, proposal, 'employer', 70), done);
    assert.deepEqual(timeline(done).map(x => x.stage), ['submitted','viewed','offered',type]);
  }
});
test('jadwal terdekat, pengingat hanya untuk jadwal terkonfirmasi dan belum lewat', () => {
  const earlier = { ...confirmed, interview: { at: 9000000 } };
  assert.deepEqual(upcomingInterviews([invited, earlier, viewed], 0), [earlier, invited]);
  assert.deepEqual(upcomingInterviews([earlier], 9000000), []);
  assert.equal(reminderTime(invited, 100), undefined);
  assert.equal(reminderTime(confirmed, 100), 8200000);
  assert.equal(reminderTime(confirmed, 8200000), undefined);
  const marked = { ...confirmed, reminderId: 'a' };
  assert.equal(advance(marked, invite, 'employer', 90).reminderId, undefined);
  assert.equal(advance(marked, { type: 'withdrawn' }, 'job_seeker', 90).reminderId, undefined);
});
test('jadwal valid, undangan, respons dan penjadwalan ulang', () => {
  assert.ok(Number.isNaN(parseSchedule('31/02/2028', '10:00')));
  assert.ok(Number.isNaN(parseSchedule('21/02/2028', '24:00')));
  assert.equal(parseSchedule('29/02/2028', '14:30'), new Date(2028, 1, 29, 14, 30).getTime());
  assert.equal(advance(viewed, invite, 'job_seeker', 30), viewed);
  assert.equal(advance(viewed, invite, 'employer', 10000001), viewed);
  assert.equal(stageOf(confirmed), 'confirmed');
  assert.equal(stageOf(advance(invited, { type: 'declined' }, 'job_seeker', 40)), 'declined');
  const request = advance(confirmed, { type: 'reschedule' }, 'job_seeker', 50);
  assert.equal(stageOf(request), 'reschedule');
  assert.equal(stageOf(advance(request, invite, 'employer', 60)), 'invited');
});
