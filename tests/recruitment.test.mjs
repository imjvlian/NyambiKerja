import assert from 'node:assert/strict';
import test from 'node:test';
import { applicationError, letterTemplate, updateLetter } from '../src/utils/recruitment.ts';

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
