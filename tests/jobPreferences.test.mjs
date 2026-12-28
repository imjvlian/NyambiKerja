import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyPreferences, parsePreferences, preferenceScore, prioritizePreferences, salaryInput } from '../src/utils/jobPreferences.ts';

const job = { category: 'Desain', jobType: 'part_time', workMode: 'Remote', salaryType: 'bulan', salary: 4000000 };
const choices = { categories: ['Desain', 'Riset'], types: ['part_time'], modes: ['Hybrid', 'Remote'] };

test('format rupiah dan simpan batas gaji opsional', () => {
  assert.equal(salaryInput('Rp 004.000.000'), '4.000.000');
  assert.equal(salaryInput(''), '');
  assert.equal(parsePreferences(emptyPreferences, '', '').value, undefined);
  const min = parsePreferences(emptyPreferences, '4.000.000', '').value;
  assert.equal(min.minMonthly, 4000000);
  assert.equal(min.maxMonthly, undefined);
  assert.equal(preferenceScore(job, min), 1);
  const max = parsePreferences(emptyPreferences, '', '4.000.000').value;
  assert.equal(preferenceScore(job, max), 1);
  assert.equal(preferenceScore({ ...job, salary: 4000001 }, max), 0);
});

test('tolak nol, nominal terlalu panjang dan batas terbalik', () => {
  for (const [min, max] of [['0', ''], ['', '0'], ['5000000', '4000000'], ['1000000000000', '']]) {
    assert.ok(parsePreferences(choices, min, max).error);
  }
});

test('setiap kelompok preferensi bernilai satu dan gaji bulanan tidak dibandingkan dengan upah per jam', () => {
  const prefs = parsePreferences(choices, '4000000', '4000000').value;
  assert.equal(preferenceScore(job, prefs), 4);
  assert.equal(preferenceScore({ ...job, salaryType: 'jam' }, prefs), 3);
  assert.equal(preferenceScore({ ...job, salary: 3999999 }, prefs), 3);
  assert.equal(preferenceScore(job, emptyPreferences), 0);
});

test('rekomendasi mempertahankan urutan lama saat seri dan tidak mengubah skor keahlian', () => {
  const items = [
    { job: { ...job, category: 'Teknologi' }, percent: 90 },
    { job, percent: 80 },
    { job: { ...job, category: 'Riset' }, percent: 50 },
  ];
  assert.deepEqual(prioritizePreferences(items), items);
  assert.deepEqual(prioritizePreferences(items, choices).map(x => x.percent), [80, 50, 90]);
  assert.deepEqual(items.map(x => x.percent), [90, 80, 50]);
});
