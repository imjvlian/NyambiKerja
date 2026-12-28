import assert from 'node:assert/strict';
import test from 'node:test';
import { FREELANCERS } from './fixtures/catalog.ts';
import { getPackages } from '../src/utils/servicePackages.ts';

test('Semua layanan punya paket unik, tarif sesuai satuan, durasi, revisi dan hasil', () => {
  const packages = FREELANCERS.flatMap(getPackages);
  assert.equal(new Set(packages.map(p => p.id)).size, 6);
  assert.deepEqual(packages.map(p => [p.price, p.unit]), [
    [5000000, 'proyek'], [2500000, 'proyek'], [1500000, 'proyek'],
    [750000, 'paket'], [150000, 'artikel'], [300000, 'iklan'],
  ]);
  for (const p of packages) {
    assert.ok(p.days > 0 && Number.isInteger(p.days));
    assert.ok(p.revisions >= 0 && Number.isInteger(p.revisions));
    assert.ok(p.scope && p.title);
  }
});

test('Urutan layanan berubah tanpa mengubah identitas paket', () => {
  const person = FREELANCERS[0];
  assert.deepEqual(getPackages({ ...person, services: [...person.services].reverse() }), getPackages(person).reverse());
});

test('Profil tanpa layanan, tarif tidak valid, dan layanan belum terdaftar tidak dapat ditawar', () => {
  const person = FREELANCERS[0];
  assert.deepEqual(getPackages({ ...person, services: [] }), []);
  assert.deepEqual(getPackages({ ...person, services: [{ ...person.services[0], price: 'Rp 1.5 / project' }] }), []);
  assert.deepEqual(getPackages({ ...person, id: 'unknown' }), []);
});
