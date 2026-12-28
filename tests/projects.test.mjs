import test from 'node:test';
import assert from 'node:assert/strict';
import { signProject, respond, bidHistory, canAdd, makeOffer, parsePrice, ownerKey } from '../src/utils/projects.ts';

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

test('Negosiasi bergiliran, menyimpan harga awal dan mengunci nilai setelah disepakati', () => {
  assert.equal(respond(offer, 'employer', 'agree'), offer);
  assert.equal(respond(offer, 'worker', 'counter', '250000'), offer);
  const counter = respond(offer, 'worker', 'counter', '300000');
  assert.deepEqual(bidHistory(counter).map(item => item.price), [250000, 300000]);
  assert.equal(respond(counter, 'worker', 'agree'), counter);
  const accepted = respond(counter, 'employer', 'agree');
  assert.equal(accepted.status, 'agreed');
  assert.equal(accepted.price, 300000);
  assert.equal(respond(accepted, 'worker', 'decline'), accepted);
});

test('Penolakan menutup penawaran', () => {
  const rejected = respond(offer, 'worker', 'decline');
  assert.equal(rejected.status, 'declined');
  assert.equal(respond(rejected, 'worker', 'agree'), rejected);
});

test('Kontrak dimulai saat pihak kedua setuju dan tenggat tidak dapat digeser', () => {
  assert.equal(signProject(offer, 'worker'), offer);
  const agreed = respond(offer, 'worker', 'agree');
  const first = signProject(agreed, 'worker', 2000);
  assert.equal(first.status, 'agreed');
  assert.equal(signProject(first, 'worker'), first);
  const active = signProject(first, 'employer', 3000);
  assert.equal(active.status, 'active');
  assert.equal(active.dueAt, 3000 + 2 * 86400000);
  assert.equal(signProject(active, 'employer'), active);
});
