import test from 'node:test';
import assert from 'node:assert/strict';
import { readDetails, documentPath, serializePatch, cloudImageId } from '../src/utils/profileData.ts';

const user = { authId: 'one', role: 'job_seeker', email: 'user@example.test', name: 'Uji', phone: '08000000' };
const id = '11111111-1111-4111-8111-111111111111';
const url = 'https://res.cloudinary.com/demo/image/upload/v12/nyambi/avatar/' + id + '.jpg';

test('Patch profil hanya memuat kolom yang dipilih dan penghapusan eksplisit', () => {
  assert.deepEqual(serializePatch({ ...user, phone: undefined, resume: undefined, letterDrafts: {} }),
    { name: 'Uji', phone: '', resume: null });
  assert.equal(readDetails(user, { phone: '' }).profile.phone, undefined);
});

test('Profil lintas perangkat memulihkan keahlian dan preferensi tanpa mengganti identitas', () => {
  const preferences = { categories: ['Desain'], types: [], modes: [] };
  const result = readDetails(user, { authId: 'other', role: 'admin', skillRatings: [{ name: 'UI' }, { name: 'UX', level: 'Mahir' }],
    jobPreferences: preferences, photo: url, location: 'Medan' });
  assert.equal(result.profile.authId, 'one');
  assert.equal(result.profile.role, 'job_seeker');
  assert.deepEqual(result.skills, ['UI', 'UX']);
  assert.deepEqual(result.profile.jobPreferences, preferences);
  assert.equal(result.profile.photo, url);
  assert.equal(result.location, 'Medan');
});

test('Lokasi PDF dibatasi per pemilik dan jenis dokumen', () => {
  assert.equal(documentPath(id, 'cv', 32), id + '/cv-32.pdf');
  assert.notEqual(documentPath(id, 'portfolio', 32), documentPath(id, 'cv', 32));
  assert.throws(() => documentPath('../test', 'cv', 32));
  assert.throws(() => documentPath('one', 'cv', NaN));
  assert.equal(readDetails(user, { resume: { size: 9999999, savedAt: 1, name: 'cv.pdf' } }).profile.resume, undefined);
});

test('Media dan profil perusahaan dipulihkan berdasarkan sumber dan peran', () => {
  assert.equal(cloudImageId(url), id);
  assert.equal(cloudImageId('https://example.test/' + id), undefined);
  assert.equal(readDetails(user, { photo: 'file:///demo', jobPreferences: {} }).profile.photo, undefined);
  const company = { name: 'Tim Uji', city: 'Medan', industry: 'Teknologi', description: 'Perusahaan pengujian profil', website: '' };
  assert.equal(readDetails(user, { company }).company, undefined);
  assert.deepEqual(readDetails({ ...user, role: 'employer' }, { company }).company, company);
});
