import assert from 'node:assert/strict';
import test from 'node:test';
import { applicationError } from '../src/utils/recruitment.ts';

test('lamaran cepat memeriksa identitas, duplikat, dan tenggat lokal', () => {
  const user = { name: 'Ayu', email: 'ayu@example.org', role: 'job_seeker' };
  const job = { deadline: '2026-01-02' };
  const now = new Date(2026, 0, 2, 23).getTime();
  assert.equal(applicationError(user, job, false, now), undefined);
  assert.ok(applicationError(null, job, false, now));
  assert.ok(applicationError(user, job, true, now));
  assert.ok(applicationError(user, job, false, now + 3600000));
});
