import test from 'node:test';
import assert from 'node:assert/strict';
import { nextBoostRefresh } from '../src/utils/boostTiming.ts';

const now = Date.parse('2026-12-29T00:00:00Z');

test('Periksa sesudah masa aktif berakhir dengan toleransi 500 milidetik', () => {
  assert.equal(nextBoostRefresh('2026-12-29T07:01:00+07:00', now), 60_500);
  assert.equal(nextBoostRefresh('2026-12-29T00:01:00Z', now + 0.5), 60_500);
});

test('Selisih jam perangkat dan server tidak memicu pemeriksaan terus-menerus', () => {
  assert.equal(nextBoostRefresh('2026-12-28T23:59:59Z', now), 5_000);
  assert.equal(nextBoostRefresh('2026-12-29T00:00:04Z', now), 5_000);
});

test('Pemeriksaan dibatasi 15 menit termasuk saat waktu tidak valid', () => {
  assert.equal(nextBoostRefresh('2026-12-29T00:15:00Z', now), 900_000);
  assert.equal(nextBoostRefresh('2026-12-30T00:00:00Z', now), 900_000);
  assert.equal(nextBoostRefresh('', now), 900_000);
});
