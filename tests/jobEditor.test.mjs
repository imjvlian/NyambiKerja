import assert from 'node:assert/strict';
import test from 'node:test';
import { jobDraft, prepareJob, jobStatus } from '../src/utils/jobEditor.ts';

const now = new Date(2028, 1, 29, 23, 59);
const form = {
  ...jobDraft('Contoh'), title: ' Admin ', location: ' Surabaya ', salary: '4.500.000',
  description: ' Pelayanan pelanggan ', deadline: '2028-02-29',
  requirements: ' Teliti \n\nTeliti\nKomunikatif', benefits: 'Pelatihan\n',
};

test('persiapan lowongan menormalkan isian dan masih menerima tanggal hari ini', () => {
  const { job } = prepareJob(form, undefined, now);
  assert.equal(job.salary, 4500000);
  assert.equal(job.title, 'Admin');
  assert.equal(job.id, '');
  assert.equal(job.publishedAt, now.toISOString());
  assert.deepEqual(job.requirements, ['Teliti', 'Komunikatif']);
  assert.deepEqual(job.benefits, ['Pelatihan']);
});

test('draf bisa dilanjutkan untuk edit tanpa mengganti identitas atau waktu terbit', () => {
  const original = { ...prepareJob(form, undefined, now).job, id: 'local', publishedAt: '2028-01-01' };
  const edit = jobDraft('Perusahaan lain', original);
  assert.deepEqual(prepareJob({ ...edit, location: 'Bandung' }, original, now).job, { ...original, location: 'Bandung' });
});

test('tolak tanggal lampau, tanggal semu dan format salah', () => {
  for (const deadline of ['2028-02-28', '2029-02-29', '2028-04-31', '2028-13-01', '29/02/2028', '']) {
    assert.ok(prepareJob({ ...form, deadline }, undefined, now).error, deadline);
  }
});

test('tolak kolom wajib kosong, pilihan tidak dikenal dan rupiah yang tidak sah', () => {
  for (const key of ['title', 'company', 'location', 'description', 'category', 'workMode', 'jobType', 'minimumEducation', 'experience', 'salaryType']) {
    assert.ok(prepareJob({ ...form, [key]: ' ' }, undefined, now).error, key);
  }
  for (const salary of ['0', '-1', '1,25', '4.50', '1e6', '9007199254740992']) {
    assert.ok(prepareJob({ ...form, salary }, undefined, now).error, salary);
  }
});

test('status kedaluwarsa mengalahkan sakelar tampil', () => {
  for (const active of [true, false]) {
    assert.equal(jobStatus({ active, expired: true }), 'Kedaluwarsa');
    assert.equal(jobStatus({ active, expired: false }), active ? 'Aktif' : 'Nonaktif');
  }
});
