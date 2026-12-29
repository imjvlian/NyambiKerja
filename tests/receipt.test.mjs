import test from 'node:test';
import assert from 'node:assert/strict';
import { receiptNumber, receiptHtml } from '../src/utils/receipt.ts';

const entry = {
  id: 'receipt-1', description: 'Boost <img src="x"> & desain', amount: 10000, kind: 'debit',
  createdAt: Date.parse('2026-12-30T17:05:00Z'), target: 'PRIVATE', balanceAfter: 987654,
};

test('Bukti rupiah tidak menyertakan saldo dan tujuan atau merender markup pengguna', () => {
  const html = receiptHtml(entry);
  assert.match(html, /Rp10\.000/);
  assert.match(html, /Dana keluar/);
  assert.match(html, /WIB/);
  assert.match(html, /&lt;img/);
  assert.doesNotMatch(html, /PRIVATE|987[.]?654|<img/);
  assert.match(html, /simulasi/);
});

test('Setiap tahap penarikan punya nomor unik tanpa mengakui pembayaran sebelum disetujui', () => {
  for (const [status, suffix] of [['pending', 'P'], ['rejected', 'R'], ['approved', 'S']]) {
    const item = { ...entry, status };
    assert.equal(receiptNumber(item), 'NK-receipt-1-' + suffix);
    if (status !== 'approved') assert.doesNotMatch(receiptHtml(item), /Berhasil|Dana keluar/);
  }
  assert.match(receiptHtml({ ...entry, kind: 'credit', refund: true }), /Dikembalikan/);
  assert.match(receiptHtml({ ...entry, kind: 'credit', paymentRef: 'abc' }), /NK-abc/);
});
