import test from 'node:test';
import assert from 'node:assert/strict';
import { deviceCache, guestTheme } from '../src/utils/deviceCache.ts';
import { syncedThreads } from '../src/utils/chatSync.ts';

const user = { role: 'job_seeker', authId: 'worker', email: 'private', letterDrafts: { job: 'surat' } };
const source = {
  theme: 'dark', user, savedJobIds: ['job'], ratings: [], location: 'Kota',
  pushToken: 'private', gpsLocation: { lat: 1, lng: 1 }, balance: 123, transactions: ['private'],
  catalog: { drafts: { 'employer/another': 'private' }, companies: ['private'] },
  inboxes: {
    'job_seeker/worker': [{ id: 'room', draft: 'draf', messages: ['private'] }, { id: 'empty', draft: '' }],
    'job_seeker/other': [{ draft: 'private' }],
  },
  submissions: [
    { id: 'sub', owner: 'worker', reminderId: 'alarm', events: ['private'], cvPath: 'private' },
    { id: 'foreign', owner: 'another', reminderId: 'private' },
  ],
};

test('Cache hanya menyimpan pekerjaan lokal pemilik dan referensi pengingat', () => {
  const cache = JSON.parse(JSON.stringify(deviceCache(source)));
  assert.deepEqual(cache, {
    theme: 'dark', savedJobIds: ['job'], ratings: [], location: 'Kota',
    letterDrafts: { job: 'surat' }, pendingDrafts: [{ id: 'room', draft: 'draf' }],
    pendingReminders: [{ id: 'sub', reminderId: 'alarm', eventCount: 1 }],
  });
  const [thread] = syncedThreads([{ id: 'room', worker: 'worker', company: 'Perusahaan' }], [], 'worker', cache.pendingDrafts);
  assert.equal(thread.draft, 'draf');
  assert.deepEqual(thread.messages, []);
  const waiting = deviceCache({ ...source, ...cache, inboxes: {}, submissions: [] });
  assert.deepEqual(waiting.pendingReminders, cache.pendingReminders);
  assert.deepEqual(waiting.pendingDrafts, cache.pendingDrafts);
});

test('Tamu, admin dan identitas berbeda hanya memuat tema dari cache lama', () => {
  for (const account of [null, { ...user, role: 'admin' }, { ...user, authId: 'other' }]) {
    assert.deepEqual(deviceCache(source, account), { theme: 'dark' });
  }
  assert.equal(guestTheme(source), 'dark');
  assert.equal(guestTheme(undefined), 'light');
});
