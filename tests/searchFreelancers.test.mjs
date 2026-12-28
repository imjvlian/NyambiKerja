import assert from 'node:assert/strict';
import test from 'node:test';
import { FREELANCERS } from './fixtures/catalog.ts';
import { searchFreelancers } from '../src/utils/searchFreelancers.ts';

const find = (...args) => searchFreelancers(FREELANCERS, ...args);

test('Pencarian kosong mempertahankan urutan profil', () => {
  assert.deepEqual(find('  ').map(r => r.person.id), FREELANCERS.map(p => p.id));
});

test('Gabungkan kata dari nama, keahlian dan portofolio tanpa membedakan kapital', () => {
  assert.deepEqual(find('  belanja  FIGMA budi ').map(r => r.person.id), ['fl-1']);
  assert.equal(find('email.com').length, 0);
});

test('Tarif mengikuti layanan yang ditemukan', () => {
  const [match] = find('bandung instagram');
  assert.equal(match.service.title, 'Desain Media Sosial');
  assert.equal(match.service.price, 'Rp 750.000 / paket');
});

test('Kota alternatif dan rating minimum inklusif mempersempit pencarian', () => {
  assert.equal(find('figma', ['Jakarta', 'Bandung'], 4.8).length, 2);
  assert.deepEqual(find('figma', ['Jakarta', 'Bandung'], 4.9).map(r => r.person.id), ['fl-2']);
  assert.equal(find('figma', ['Surabaya']).length, 0);
});

test('Profil tanpa layanan tetap bisa ditemukan', () => {
  const [match] = searchFreelancers([{ ...FREELANCERS[0], services: [] }], 'Budi');
  assert.equal(match.service, undefined);
});
