import assert from 'node:assert/strict';
import test from 'node:test';
import { imageUploadError, MediaError, proofErrorMessage, readUpload, unusedPortfolioPdf, validPortfolioLink } from '../src/utils/mediaUpload.ts';

test('Kegagalan unggah bukti dibedakan dari batas waktu pengerjaan', () => {
  for (const [status, hint] of [[400, /JPG/], [401, /Sesi/], [403, /verifikasi/], [413, /5 MB/],
    [429, /menit/], [502, /Layanan unggah/], [undefined, /koneksi/]]) {
    const message = proofErrorMessage(imageUploadError(status));
    assert.match(message, hint);
    assert.doesNotMatch(message, /waktu pengerjaan/);
  }
  assert.match(proofErrorMessage(new MediaError('Pilih ulang berkas.')), /Pilih ulang/);
  assert.match(proofErrorMessage({ message: 'Claim unavailable' }), /waktu pengerjaan/);
  assert.match(proofErrorMessage({ message: 'Invalid proof' }), /diverifikasi/);
  assert.doesNotMatch(proofErrorMessage(Error('private path')), /private path/);
});

const file = bytes => ({ size: bytes.length, arrayBuffer: async () => bytes.buffer });
const pdf = Uint8Array.from(Buffer.from('%PDF-1.7\n%%EOF'));
const metadata = { name: 'karya.PDF', size: pdf.length };

test('Gambar dengan header JPG, PNG dan WebP diterima tanpa mengubah isi', async () => {
  for (const header of [[255, 216, 255], [137, 80, 78, 71, 13, 10, 26, 10], Buffer.from('RIFF0000WEBP')]) {
    const bytes = new Uint8Array(16);
    bytes.set(header);
    assert.equal(await readUpload(file(bytes)), bytes.buffer);
  }
  await assert.rejects(readUpload(file(pdf)), /JPG/);
  await assert.rejects(readUpload(file(Uint8Array.of(255, 216, 255))), /JPG/);
});

test('Berkas kosong, ukuran tidak valid atau melebihi batas ditolak sebelum dibaca', async () => {
  let reads = 0;
  for (const size of [0, -1, NaN, Infinity, 5 * 1024 * 1024 + 1]) {
    const invalid = { size, arrayBuffer: async () => { reads++; return pdf.buffer; } };
    await assert.rejects(readUpload(invalid), MediaError);
    await assert.rejects(readUpload(invalid, metadata), MediaError);
  }
  assert.equal(reads, 0);
});

test('PDF memerlukan ekstensi, isi dan ukuran yang sesuai', async () => {
  assert.equal(await readUpload(file(pdf), metadata), pdf.buffer);
  await assert.rejects(readUpload(file(pdf), { ...metadata, name: 'karya.txt' }), /PDF/);
  await assert.rejects(readUpload(file(new Uint8Array(pdf.length)), metadata), /PDF/);
  await assert.rejects(readUpload(file(pdf), { ...metadata, size: 12 }), /berubah/);
  await assert.rejects(readUpload({ ...file(pdf), size: 1 }), /berubah/);
  await assert.rejects(readUpload({ size: 1, arrayBuffer: async () => { throw Error('private path'); } }), /tidak dapat dibaca/);
});

test('Tautan karya harus HTTPS dan tidak memuat kredensial', () => {
  assert.equal(validPortfolioLink('https://contoh.id/proyek?q=1#hasil'), true);
  for (const url of ['http://contoh.id', 'https://', 'https:///contoh.id', 'https://x:y@contoh.id', 'https://contoh.id/a b', 'https://x:invalid']) {
    assert.equal(validPortfolioLink(url), false);
  }
});

test('Pembersihan PDF memerlukan profil terbaca tanpa referensi ke PDF tersebut', () => {
  for (const details of [null, undefined, [], { portfolios: 'error' }, { portfolios: [null] }, { portfolios: [{ id: 'portfolio-123' }] }]) {
    assert.equal(unusedPortfolioPdf(details, 123), false);
  }
  assert.equal(unusedPortfolioPdf({ portfolios: [{ id: 'portfolio-124' }] }, 123), true);
  assert.equal(unusedPortfolioPdf({}, 123), true);
});
