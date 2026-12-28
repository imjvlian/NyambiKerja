import assert from 'node:assert/strict';
import test from 'node:test';
import { CONVERSATIONS, EMPLOYER_CONVERSATIONS } from './fixtures/catalog.ts';
import { startThread, changeThread, initialThreads, updateInbox } from '../src/utils/chats.ts';

test('Nama lawan bicara dan status baca mengikuti peran tanpa mengubah contoh', () => {
  const workers = initialThreads(EMPLOYER_CONVERSATIONS);
  const companies = initialThreads(CONVERSATIONS);
  assert.equal(workers[0].name, EMPLOYER_CONVERSATIONS[0].worker);
  assert.equal(companies[0].name, CONVERSATIONS[0].company);
  assert.equal(updateInbox(workers, companies[0].id, { type: 'read' }, 1), workers);
  const seen = updateInbox(workers, workers[0].id, { type: 'read' }, 2);
  assert.equal(seen[0].unread, false);
  assert.equal(workers[0].unread, true);
});

test('Draf per percakapan, batas panjang, pesan kosong dan urutan setelah mengirim', () => {
  const before = initialThreads(CONVERSATIONS);
  const id = before[2].id;
  const draft = text => updateInbox(before, id, { type: 'draft', text }, 10);
  const empty = draft('  ');
  assert.equal(updateInbox(empty, id, { type: 'send' }, 12), empty);
  assert.equal(draft('x'.repeat(2100))[2].draft.length, 2000);
  const sent = updateInbox(draft(' Halo '), id, { type: 'send' }, 15);
  assert.equal(sent[0].id, id);
  assert.equal(sent[0].draft, '');
  assert.equal(sent[0].messages.at(-1).text, 'Halo');
  assert.equal(sent[1], before[0]);
});

test('Balasan setelah muat ulang tidak ganda atau menghapus draf baru', () => {
  const initial = initialThreads(CONVERSATIONS)[0];
  const sent = changeThread({ ...initial, draft: 'Satu' }, { type: 'send' }, 100);
  const stored = JSON.parse(JSON.stringify({ ...sent, draft: 'Dua' }));
  assert.equal(changeThread(stored, { type: 'reply' }, 101), stored);
  const replied = changeThread(stored, { type: 'reply' }, 1700);
  assert.equal(replied.messages.at(-1).from, 'them');
  assert.equal(replied.unread, true);
  assert.equal(replied.draft, 'Dua');
  assert.equal(changeThread(replied, { type: 'reply' }, 2000), replied);
});

test('Topik proyek tetap terpisah meski nama dan judul sama, draf tersimpan', () => {
  const topic = { kind: 'project', reference: 'p1', name: 'Siti Rahayu', title: 'Desain' };
  const first = startThread([], topic, 10);
  const threads = updateInbox(first.threads, first.id, { type: 'draft', text: 'Boleh tanya?' }, 20);
  const reopened = startThread(threads, topic, 30);
  assert.equal(reopened.threads, threads);
  assert.equal(reopened.threads[0].draft, 'Boleh tanya?');
  assert.equal(threads[0].initials, 'SR');
  assert.equal(startThread(threads, { ...topic, reference: 'p2' }, 40).threads.length, 2);
});

test('Detail pelamar contoh membuka chat yang sudah ada, lamaran lokal dipisahkan', () => {
  const threads = initialThreads(EMPLOYER_CONVERSATIONS);
  const topic = { kind: 'applicant', reference: 'a1', name: threads[0].name, title: threads[0].jobTitle };
  assert.equal(startThread(threads, topic, 42).id, threads[0].id);
  assert.equal(startThread(threads, { ...topic, kind: 'submission' }, 42).threads.length, threads.length + 1);
});
