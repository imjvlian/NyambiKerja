import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

const hook = registerHooks({
  resolve(specifier, context, next) {
    return next(['../types/index', './skills', './profileHistory', './certificates'].includes(specifier)
      ? specifier + '.ts' : specifier, context);
  },
});
const { professionalProfile } = await import('../src/utils/professionalProfile.ts');
hook.deregister();

test('profil publik hanya membawa informasi profesional yang dipilih', () => {
  const data = professionalProfile({
    name: 'Ayu', availability: 'open', email: 'PRIVATE', phone: 'PRIVATE', photo: 'PRIVATE',
    jobPreferences: { categories: ['Desain'], minMonthly: 3456789 }, resume: { name: 'PRIVATE' },
    certificates: [{ name: 'Desain', issuer: 'LSP', issued: '01/2024', expires: '01/2025', credentialId: 'PRIVATE', url: 'PRIVATE' }],
    skillRatings: [{ name: 'Figma', level: 'Mahir' }],
  }, ['Figma'], [{ title: 'Sketsa', description: 'Logo', url: 'PRIVATE' }]);
  assert.doesNotMatch(JSON.stringify(data), /PRIVATE|3456789/);
  assert.equal(data.status, 'Terbuka untuk tawaran');
  assert.equal(data.headline, 'Desain');
  assert.deepEqual(data.skills, ['Figma · Mahir']);
  assert.deepEqual(data.sections.map(s => s.title), ['Sertifikat & lisensi', 'Portofolio']);
});

test('status tersembunyi dan bagian kosong tidak dimunculkan', () => {
  const data = professionalProfile({ name: 'Ayu' }, [], []);
  assert.equal(data.status, undefined);
  assert.deepEqual(data.sections, []);
});
