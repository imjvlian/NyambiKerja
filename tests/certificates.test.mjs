import test from 'node:test';
import assert from 'node:assert/strict';
import { certificateError, expired, formatMonth, saveCertificate, validCredentialUrl } from '../src/utils/certificates.ts';
import { profileCompletion } from '../src/utils/profileCompletion.ts';

const today = new Date(2026, 0, 15);
const item = { id: 'a', name: 'Barista', issuer: 'LSP', issued: '12/2025', expires: '', credentialId: '', url: '' };

test('input bulan dan pengecekan masa berlaku hingga akhir bulan', () => {
  assert.equal(formatMonth('012026'), '01/2026');
  assert.equal(formatMonth('01/'), '01');
  assert.equal(expired('01/2026', today), false);
  assert.equal(expired('12/2025', today), true);
  assert.equal(expired('', today), false);
  assert.equal(certificateError(item, today), undefined);
  assert.equal(certificateError({ ...item, expires: '12/2025' }, today), undefined);
});

test('tolak data kosong, bulan tidak valid, terbit di masa depan, periode terbalik dan tautan tidak valid', () => {
  for (const patch of [{ name: ' ' }, { issuer: '' }, { issued: '' }, { issued: '13/2025' },
    { issued: '02/2026' }, { expires: '00/2027' }, { expires: '11/2025' }, { url: 'file:///doc' }]) {
    assert.ok(certificateError({ ...item, ...patch }, today));
  }
  assert.ok(validCredentialUrl('https://example.org/id/123'));
  assert.ok(!validCredentialUrl('https://user@example.org'));
});

test('tambah dan edit tanpa duplikat, urut terbaru, skor profil tidak berubah', () => {
  const first = [item];
  const list = saveCertificate(first, { ...item, id: 'b', issued: '01/2026' });
  const updated = saveCertificate(list, { ...item, name: 'Barista 2' });
  assert.deepEqual(updated.map(x => x.name), ['Barista', 'Barista 2']);
  assert.equal(first.length, 1);
  assert.equal(item.name, 'Barista');
  const profile = { name: 'Budi', email: 'budi@example.org' };
  assert.deepEqual(profileCompletion({ ...profile, certificates: updated }, []), profileCompletion(profile, []));
});
