import test from 'node:test';
import assert from 'node:assert/strict';
import { walletHistory, walletTotals } from '../src/utils/walletHistory.ts';

const rows = [
  { id: 'A1', kind: 'debit', status: 'pending', amount: 35000, description: 'Tarik saldo', target: '•••• 2324' },
  { id: 'A2', kind: 'debit', status: 'rejected', amount: 25000, description: 'Tarik saldo' },
  { id: 'A3', kind: 'credit', status: 'approved', amount: 100000, method: 'QRIS', description: 'Isi saldo' },
  { id: 'A4', kind: 'debit', amount: 5000, description: 'Promosi' },
];

test('Ringkasan hanya menjumlahkan mutasi berhasil dan memisahkan dana tertahan', () => {
  assert.deepEqual(walletTotals(rows), { credit: 100000, debit: 5000, held: 35000 });
  assert.deepEqual(walletTotals([]), { credit: 0, debit: 0, held: 0 });
});

test('Filter mempertahankan urutan dan transaksi lama tanpa status', () => {
  assert.deepEqual(walletHistory(rows, 'Semua', '   '), rows);
  assert.deepEqual(walletHistory(rows, 'Keluar', ''), [rows[3]]);
  assert.deepEqual(walletHistory(rows, 'Masuk', ''), [rows[2]]);
  assert.deepEqual(walletHistory(rows, 'Ditolak', ''), [rows[1]]);
});

test('Pencarian mendukung metode, referensi, dan tujuan tersamar bersama filter', () => {
  assert.deepEqual(walletHistory(rows, 'Semua', ' a3 qris  ISI'), [rows[2]]);
  assert.deepEqual(walletHistory(rows, 'Menunggu', '2324'), [rows[0]]);
  assert.deepEqual(walletHistory(rows, 'Ditolak', '2324'), []);
  assert.deepEqual(walletHistory(rows, 'Masuk', 'tarik'), []);
});
