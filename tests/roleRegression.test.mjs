import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { detailId, applicantDetails, freelancerDetails } from '../src/utils/detailRoutes.ts';
import { advance, stageOf, historyFor } from '../src/utils/recruitment.ts';
import { submission } from '../src/utils/recruitmentSync.ts';
import { deviceCache } from '../src/utils/deviceCache.ts';
import { ratingKey, saveRating } from '../src/utils/localRatings.ts';
import { taskSnapshot } from '../src/utils/taskSync.ts';
import { accountProject } from '../src/utils/projectSync.ts';

const application = (id, applicant) => submission({
  id, applicant, job_id: 'j', submitted: '2026-01-01', cv_path: null,
  payload: { title: 'Desain', company: 'Studio', events: [{ stage: 'submitted', at: 1 }] },
});
const a = application('a', 'one');
const b = application('b', 'two');

test('Lamaran → detail pelamar → penawaran → penerimaan → riwayat pekerja', () => {
  const [target] = applicantDetails([b, a], 'a');
  assert.deepEqual(applicantDetails([b, a], 'one'), [a]);
  const viewed = advance(target, { type: 'viewed' }, 'employer', 2);
  const offered = advance(viewed, { type: 'offered', offer: {
    salary: 5000000, startDate: '01/01/2030', terms: 'Kontrak',
  } }, 'employer', 3);
  const hired = advance(offered, { type: 'hired' }, 'job_seeker', 4);
  assert.equal(stageOf(hired), 'hired');
  assert.deepEqual(historyFor([b, hired], 'one'), [hired]);
  assert.deepEqual(historyFor([b, hired], 'two'), [b]);
  assert.deepEqual(historyFor([b, hired], 'admin'), []);
});

const service = { id: 's', author: 'one', side: 'worker', active: true };
test('Rute lama membuka jasa aktif menurut publikasi atau penulis, tanpa mencampur proyek', () => {
  const posts = [{ ...service, id: 'other', author: 'two' }, service];
  for (const id of ['s', 'one']) assert.deepEqual(freelancerDetails(posts, id), [service]);
  assert.deepEqual(freelancerDetails([{ ...service, active: false }], 's'), []);
  assert.deepEqual(freelancerDetails([{ ...service, side: 'employer' }], 's'), []);
  const project = { id: 'p', worker: service.author, employer: 'firm', payload: {}, version: 1 };
  for (const account of ['one', 'firm']) assert.equal(accountProject(project, account, account).id, 'p');
  assert.throws(() => accountProject(project, 'two', 'two'));
});

test('ID lama yang hilang atau ambigu tidak menampilkan daftar umum', () => {
  for (const raw of [undefined, null, '', ' one ', ['one', 'two'], 'deleted']) {
    assert.deepEqual(applicantDetails([a, b], detailId(raw)), []);
    assert.deepEqual(freelancerDetails([service], detailId(raw)), []);
  }
  const alias = readFileSync('src/app/(jobseeker)/gig/index.tsx', 'utf8');
  assert.match(alias, /export \{ default \} from '\.\/\[id\]'/);
});

test('Tugas → bukti → pembayaran simulasi, peserta dan sinkronisasi ulang', () => {
  const data = {
    tasks: [{ id: 't', employer: 'firm', active: true, payload: { title: 'Foto', reward: 50 }, remaining: 0 }],
    claims: [{ task_id: 't', worker: 'one', started: '2026-01-01', deadline: '2026-01-02', status: 'submitted', proof: 'test' }],
    payments: [],
  };
  const load = (id, state) => taskSnapshot(data, id, id, state?.balance ?? 100, state?.transactions ?? []);
  assert.equal(load('firm').proofs.length, 1);
  assert.equal(load('one').gigClaims.t.proofId, 'test');
  for (const id of ['two', 'admin', 'other-firm']) assert.deepEqual(load(id).proofs, []);
  data.claims[0].status = 'verified';
  assert.equal(load('one').gigClaims.t.status, 'verified');
  data.payments.push({ task_id: 't', worker: 'one', amount: 50, paid_at: '2026-01-02' });
  for (const [id, expected] of [['firm', 50], ['one', 150], ['two', 100], ['admin', 100]]) {
    const state = load(id, load(id));
    assert.equal(state.balance, expected);
    assert.deepEqual(state.proofs, []);
    assert.equal(state.transactions.length, expected === 100 ? 0 : 1);
  }
});

test('Penilaian lokal tetap terpisah menurut lamaran, tugas dan akun', () => {
  const rate = (kind, id, stars) => ({ targetKind: 'employer', targetKey: ratingKey(kind, id), stars });
  let ratings = saveRating([], rate('submission', 'a', 2));
  ratings = saveRating(ratings, rate('submission', 'b', 3));
  ratings = saveRating(ratings, rate('gig', 'a', 5));
  ratings = saveRating(ratings, rate('submission', 'a', 4));
  assert.deepEqual(ratings.map(r => r.stars), [3, 5, 4]);
  for (const stars of [0, 1.5, 6]) assert.equal(saveRating(ratings, rate('gig', 'a', stars)), ratings);
  const user = { role: 'job_seeker', authId: 'one' };
  const source = { user, ratings, theme: 'light', catalog: { drafts: {} }, inboxes: {}, submissions: [] };
  assert.deepEqual(deviceCache(source).ratings, ratings);
  for (const role of ['job_seeker', 'employer', 'admin']) {
    assert.equal(deviceCache(source, { role, authId: 'two' }).ratings, undefined);
  }
});
