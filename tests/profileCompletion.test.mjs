import assert from 'node:assert/strict';
import test from 'node:test';
import { profileCompletion } from '../src/utils/profileCompletion.ts';

const user = {
  name: 'Ayu', email: 'ayu@example.org', phone: '+62 812-3456-7890', photo: 'file:///foto.jpg',
  education: [{ sekolah: 'SMK 1', jurusan: '', lulus: '' }],
};

test('empty profile and whitespace have no completion credit', () => {
  assert.equal(profileCompletion(null, []).percent, 0);
  const blank = { name: ' ', email: ' ', phone: ' ', photo: ' ', education: [{ sekolah: ' ' }] };
  assert.equal(profileCompletion(blank, [' ']).percent, 0);
});

test('first-time applicants can complete the profile without creating a work record', () => {
  assert.equal(profileCompletion(user, ['Excel']).percent, 86);
  assert.equal(profileCompletion({ ...user, noExperience: true }, ['Excel']).percent, 100);
});

test('a complete work record counts once and partial records do not count', () => {
  const entry = { jabatan: 'Admin', perusahaan: 'Toko', tahun: '2025' };
  const score = (...experience) => profileCompletion({ ...user, experience }, ['Excel']).completed;
  assert.equal(score({ ...entry, tahun: '20' }), 6);
  assert.equal(score({ ...entry, perusahaan: ' ' }), 6);
  assert.equal(score(entry, entry), 7);
});

test('invalid contact fields are identified individually', () => {
  const result = profileCompletion({ ...user, email: 'ayu@', phone: '0812', noExperience: true }, ['Excel']);
  assert.deepEqual(result.fields.filter((field) => !field.complete).map((field) => field.key), ['email', 'phone']);
});
