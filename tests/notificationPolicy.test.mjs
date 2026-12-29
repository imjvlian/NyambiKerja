import assert from 'node:assert/strict';
import test from 'node:test';
import { notificationRoute, allowsInstant, categoryFor, defaultPreferences, notificationOwner } from '../src/utils/notificationPolicy.ts';

test('Pengumuman developer hanya membuka pengaturan admin', () => {
  assert.equal(notificationRoute('admin', 'dev-announcement'), '/(admin)/settings');
  for (const role of ['job_seeker', 'employer']) assert.equal(notificationRoute(role, 'dev-announcement'), undefined);
});

test('Preferensi notifikasi dibedakan menurut akun dan peran', () => {
  const user = { role: 'employer', email: ' Demo@Example.org ' };
  assert.equal(notificationOwner(user), 'employer/demo@example.org');
  assert.notEqual(notificationOwner(user), notificationOwner({ ...user, role: 'job_seeker' }));
  assert.notEqual(notificationOwner(user), notificationOwner({ ...user, email: 'other@example.org' }));
  assert.equal(notificationOwner(null), '');
  assert.equal(notificationOwner({ ...user, email: ' ' }), '');
});

test('Setiap kategori hanya mengendalikan jenis pemberitahuannya sendiri', () => {
  const entries = [
    ['chat_message', 'chat'], ['message-received', 'chat'], ['project_updated', 'projects'],
    ['application_status_updated', 'applications'], ['job_applied', 'applications'],
    ['saved-search-match', 'jobs'], ['wallet_top_up', 'wallet'], ['gig_updated', 'tasks'], [undefined, 'other'],
  ];
  for (const [type, category] of entries) {
    assert.equal(categoryFor(type), category);
    assert.equal(allowsInstant(defaultPreferences, type), true);
    assert.equal(allowsInstant({ ...defaultPreferences, [category]: false }, type), false);
    assert.equal(allowsInstant({ ...defaultPreferences, instant: false }, type), false);
  }
  assert.equal(allowsInstant({ ...defaultPreferences, jobs: false }, 'job_applied'), true);
});

test('Navigasi notifikasi membatasi tujuan menurut peran dan jenis yang dikenal', () => {
  assert.equal(notificationRoute('job_seeker', 'saved-search-match'), '/(jobseeker)/notifications');
  assert.equal(notificationRoute('employer', 'saved-search-match'), undefined);
  assert.equal(notificationRoute('job_seeker', 'interview_reminder'), '/(jobseeker)/applications');
  assert.equal(notificationRoute('employer', 'chat_message'), '/(employer)/chat');
  assert.equal(notificationRoute('job_seeker', 'project_updated'), '/projects');
  assert.equal(notificationRoute('admin', 'project_updated'), undefined);
  assert.equal(notificationRoute('job_seeker', 'https://example.org'), undefined);
});
