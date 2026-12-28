import test from 'node:test';
import assert from 'node:assert/strict';
import { canAdd, makeOffer, parsePrice, ownerKey } from '../src/utils/projects.ts';

const user = { role: 'employer', name: 'Demo', email: ' Tes@example.com ' };
const pkg = { id: 'pkg', title: 'Poster', scope: 'Satu poster', days: 2, revisions: 1 };
const offer = makeOffer(user, pkg, 'fl-2', 'Siti', 'Poster untuk acara', '250000', 1000);

test('Penawaran menyimpan ketentuan paket dan pemilik per akun dan peran', () => {
  assert.equal(offer.owner, 'employer/tes@example.com');
  assert.equal(offer.scope, pkg.scope);
  assert.equal(offer.price, 250000);
  const worker = { ...user, role: 'job_seeker' };
  assert.notEqual(ownerKey(worker), offer.owner);
  assert.equal(makeOffer(worker, pkg, '', '', offer.brief, '20000').worker, user.name);
});

test('Tolak angka ambigu, brief kosong, dan duplikat yang masih menunggu', () => {
  for (const input of ['0', '-2', '2.50', '1e6', '1234567890123']) assert.equal(parsePrice(input), 0);
  assert.equal(makeOffer(user, pkg, 'fl-2', 'Siti', '  ', '10000'), null);
  assert.equal(canAdd([offer], { ...offer, id: 'baru' }), false);
  assert.equal(canAdd([{ ...offer, status: 'declined' }], { ...offer, id: 'baru' }), true);
});
