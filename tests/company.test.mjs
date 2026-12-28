import test from 'node:test';
import assert from 'node:assert/strict';
import { companyCompletion, companyError, companyStats, normalizeCompany } from '../src/utils/company.ts';

const profile = {
  name: '  Ruang   Karya ', city: ' Malang ', industry: 'Teknologi',
  description: '  Pengembang aplikasi mobile untuk UMKM.  ', website: '',
};

test('Kelengkapan berdasarkan empat bidang wajib, situs boleh kosong', () => {
  assert.equal(companyError(profile), '');
  assert.equal(companyCompletion(profile), 100);
  assert.equal(companyCompletion({ ...profile, description: 'Pendek', city: '   ' }), 50);
  assert.ok(companyError({ ...profile, name: 'x'.repeat(101) }));
  assert.ok(companyError({ ...profile, industry: '    ' }));
  const clean = normalizeCompany(profile);
  assert.equal(clean.name, 'Ruang Karya');
  assert.equal(clean.description, profile.description.trim());
  assert.notEqual(clean.city, profile.city);
});

test('Situs profil memerlukan alamat HTTPS tanpa kredensial', () => {
  assert.equal(companyError({ ...profile, website: ' https://contoh.id/karier ' }), '');
  for (const website of ['contoh.id', 'http://contoh.id', 'https://user@contoh.id', 'https://bad domain', 'https://', 'https:///contoh.id']) {
    assert.ok(companyError({ ...profile, website }));
  }
});

test('Statistik perusahaan mengecualikan contoh, lowongan berakhir dan tugas penuh', () => {
  const job = { id: 'local', sample: false, active: true, expired: false };
  const jobs = [job, { ...job, id: 'old', expired: true }, { ...job, id: 'demo', sample: true }];
  const gigs = [{ active: true, remainingQuota: 1 }, { active: true, remainingQuota: 0 }, { active: false, remainingQuota: 2 }];
  const submissions = ['local', 'old', 'demo', 'other'].map(jobId => ({ jobId }));
  assert.deepEqual(companyStats(jobs, gigs, submissions), { activeJobs: 1, activeGigs: 1, applications: 2 });
});
