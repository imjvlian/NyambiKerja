import test from 'node:test';
import assert from 'node:assert/strict';
import { createNoticeTracker, createQueueTracker, delivery } from '../src/utils/noticeDelivery.ts';
import { allowsInstant, notificationRoute, resolvePreferences } from '../src/utils/notificationPolicy.ts';

const ready = { Chat: true, Saldo: true, Tugas: true, Proyek: true, Lamaran: true };
const item = (id, category = 'Chat') => ({ id, category, unread: true });

test('Antrean admin hanya memberi tahu pengajuan baru dan tidak membuka layar peran lain', () => {
  const changed = createQueueTracker();
  const pending = { id: 'a', status: 'pending' };
  assert.equal(changed([pending]), false);
  assert.equal(changed([{ ...pending, status: 'approved' }]), false);
  assert.equal(changed([{ ...pending, id: 'b' }]), true);
  assert.equal(changed([{ ...pending, id: 'b' }]), false);
  assert.equal(notificationRoute('admin', 'admin_report'), '/(admin)/moderation');
  assert.equal(notificationRoute('admin', 'admin_withdrawal'), '/(admin)/withdrawals');
  assert.equal(notificationRoute('job_seeker', 'admin_withdrawal'), undefined);
  assert.equal(notificationRoute('employer', 'admin_report'), undefined);
  assert.equal(allowsInstant(resolvePreferences({ moderation: false }), 'admin_report'), false);
});

test('Sinkronisasi pertama per kategori dan masuk ulang tidak membunyikan riwayat', () => {
  const track = createNoticeTracker();
  const history = [item('a'), item('b', 'Saldo')];
  assert.deepEqual(track(history, { ...ready, Saldo: false }), []);
  assert.deepEqual(track(history, ready), []);
  const updates = [...history, item('c'), item('d'), item('e', 'Tugas'), item('f', 'Lowongan')];
  assert.deepEqual(track(updates, ready).sort(), ['Chat', 'Tugas']);
  assert.deepEqual(track(updates, ready), []);
  assert.deepEqual(createNoticeTracker()(updates, ready), []);
});

test('Pembaruan saat koneksi pulih hanya dikirim sekali dan melewati notifikasi dibaca', () => {
  const track = createNoticeTracker();
  track([], ready);
  const updates = [item('x', 'Lamaran'), { ...item('y'), unread: false }, { ...item('z'), example: true }];
  assert.deepEqual(track(updates, { ...ready, Lamaran: false }), []);
  assert.deepEqual(track(updates, ready), ['Lamaran']);
  assert.deepEqual(track(updates, ready), []);
});

test('Preferensi lama dan tujuan notifikasi sesuai pilihan pengguna dan peran', () => {
  const migrated = resolvePreferences({ other: false });
  assert.equal(allowsInstant(migrated, 'wallet_updated'), false);
  assert.equal(allowsInstant(migrated, 'gig_updated'), false);
  assert.equal(allowsInstant(resolvePreferences({ ...migrated, wallet: true }), 'wallet_updated'), true);
  for (const [type] of Object.values(delivery)) {
    assert.ok(notificationRoute('job_seeker', type));
    assert.ok(notificationRoute('employer', type));
    assert.equal(notificationRoute('admin', type), undefined);
  }
});
