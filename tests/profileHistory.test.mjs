import test from 'node:test';
import assert from 'node:assert/strict';
import { profileHistory, validPeriod } from '../src/utils/profileHistory.ts';

test('pekerjaan aktif lebih dulu dan data lama tetap utuh', () => {
  const job = { jabatan: 'Kasir', perusahaan: 'Toko', tahun: '2020' };
  const experience = [job, { ...job, selesai: '2024' }, { ...job, tahun: '2019', aktif: true }];
  assert.deepEqual(profileHistory({ experience }, 'experience').map(x => x.period),
    ['2019 – Sekarang', '2020 – 2024', '2020']);
  assert.equal(experience[0], job);
});

test('pendidikan tanpa tahun di akhir dan tahun yang sama diringkas', () => {
  const school = { sekolah: 'SMK', jurusan: '', lulus: '' };
  const education = [school, { ...school, lulus: '2023' }, { ...school, mulai: '2024', lulus: '2024' },
    { ...school, aktif: true }];
  assert.deepEqual(profileHistory({ education }, 'education').map(x => x.period),
    ['Sekarang', '2024', '2023', '']);
  assert.deepEqual(profileHistory(null, 'experience'), []);
});

test('periode menerima tahun opsional dan menolak urutan terbalik atau tahun tidak valid', () => {
  assert.ok(validPeriod('', ''));
  assert.ok(validPeriod('2020', '2020'));
  assert.ok(validPeriod('', '2022'));
  assert.ok(!validPeriod('2023', '2022'));
  assert.ok(!validPeriod('20a3', ''));
  assert.ok(!validPeriod('', String(new Date().getFullYear() + 1)));
});
