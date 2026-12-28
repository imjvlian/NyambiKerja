import assert from 'node:assert/strict';
import test from 'node:test';
import { buildNotices, readTargets } from '../src/utils/notices.ts';

const account = 'job_seeker/user@example.org';
const submission = { id: 'application', owner: 'user@example.org', submittedAt: 10, title: 'Admin', company: 'Demo', name: 'Pelamar' };
const project = { id: 'project', owner: account, title: 'Poster', createdAt: 5, updatedAt: 30, status: 'active' };
const sources = {
  account, applicantKey: submission.owner, employer: false, readIds: [], alerts: [], threads: [],
  submissions: [submission], projects: [project],
  examples: [{ id: 'n1', title: 'Contoh', unread: true }],
  projectLabels: { active: 'Dikerjakan' }, stageLabels: { submitted: 'Terkirim', invited: 'Undangan' },
};

test('Notifikasi dibatasi per akun, dengan lamaran perangkat tersedia untuk pemberi kerja', () => {
  const mine = buildNotices(sources);
  assert.deepEqual(mine.map(n => n.category), ['Proyek', 'Lamaran', 'Lamaran']);
  assert.equal(mine[0].href.params.projectId, project.id);
  assert.deepEqual(buildNotices({ ...sources, account: '' }), []);
  const other = buildNotices({ ...sources, account: 'job_seeker/other', applicantKey: 'other', readIds: mine.map(n => n.id) });
  assert.equal(other.length, 1);
  assert.equal(other[0].unread, true);
  const employer = buildNotices({ ...sources, account: 'employer/demo', employer: true, examples: [] });
  assert.equal(employer.length, 1);
  assert.equal(employer[0].href, '/(employer)/applicants');
});

test('Perubahan proyek dan lamaran mengganti kabar lama dan menjadikannya belum dibaca', () => {
  const readIds = buildNotices(sources).map(n => n.id);
  assert.equal(buildNotices({ ...sources, readIds }).some(n => n.unread), false);
  const changes = buildNotices({
    ...sources, readIds, projects: [{ ...project, updatedAt: 40 }],
    submissions: [{ ...submission, events: [{ stage: 'invited', at: 50 }] }],
  });
  assert.deepEqual(changes.map(n => n.unread), [true, true, false]);
  assert.equal(changes[0].desc, 'Demo · Undangan');
});

test('Tandai baca memisahkan chat dari pencarian tersimpan dan melewati yang sudah dibaca', () => {
  const thread = { id: 'abc', unread: true, updatedAt: 20, messages: [{ id: 'last' }] };
  const alerts = [{ id: 'job-alert:demo:job', job: { id: 'job', company: 'Demo' } }];
  const items = buildNotices({ ...sources, projects: [], submissions: [], examples: [],
    alerts, threads: [thread, { ...thread, id: 'other', unread: false }] });
  assert.deepEqual(items.map(item => item.href.params.id), ['abc', 'job']);
  assert.deepEqual(readTargets(items), { ids: [alerts[0].id], threads: ['abc'] });
  assert.deepEqual(readTargets([{ ...items[1], unread: false }]), { ids: [], threads: [] });
});
