import test from 'node:test';
import assert from 'node:assert/strict';
import { syncedThreads } from '../src/utils/chatSync.ts';
import { changeThread } from '../src/utils/chats.ts';

const room = { id: 'room', worker: 'one', employer: 'two', worker_name: 'Nama Uji', company: 'Kantor',
  title: 'UI', last_seq: 2, worker_read: 2, employer_read: 1, updated: '2026-12-20' };
const first = { conversation: 'room', sender: 'two', seq: 1, sent: room.updated, request_id: 'first', body: 'Hai' };
const second = { ...first, sender: 'one', seq: 2, request_id: 'next', body: 'Halo' };

test('Sinkronisasi chat mengurutkan pesan satu kali dan membaca status per pihak', () => {
  const rows = [second,first,second];
  const [firm] = syncedThreads([room],rows,'two',[]);
  assert.equal(firm.name, 'Nama Uji');
  assert.deepEqual(firm.messages.map(m => m.from), ['me','them']);
  assert.equal(firm.unread, true);
  assert.equal(syncedThreads([room],rows,'one',[])[0].unread, false);
  assert.deepEqual(syncedThreads([room],rows,'outsider',[]), []);
});

test('Konfirmasi kirim menghapus draf yang sesuai dan mempertahankan edit baru', () => {
  const pending = { id:'room', draft:'Halo', operation:'next' };
  const [delivered] = syncedThreads([room],[second],'one',[pending]);
  assert.equal(delivered.draft,'');
  const changed = changeThread(pending,{type:'draft',text:'Berikutnya'},0);
  assert.equal(syncedThreads([room],[second],'one',[changed])[0].draft,'Berikutnya');
  assert.equal(syncedThreads([room],[first],'one',[pending])[0].draft,'Halo');
});
