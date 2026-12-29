import assert from 'node:assert/strict';
import test from 'node:test';
import { resumeHtml } from '../src/utils/resumeHtml.ts';

const profile = {
  name: 'Ayu & Putri', headline: 'Barista', status: 'Tidak tersedia',
  skills: ['Kopi · Mahir'], email: 'private@example.org', phone: '0812345678',
  sections: [{ title: 'Pengalaman kerja', entries: [{ title: 'Barista', detail: 'Kafe Kita', period: '2024 – Sekarang' }] }],
};

test('CV menampilkan riwayat dan kontak yang dipilih tanpa status atau kontak lain', () => {
  const html = resumeHtml(profile, [profile.email], 'Ahli kopi');
  assert.match(html, /Ayu &amp; Putri/);
  for (const value of ['Kopi · Mahir', 'Ahli kopi', 'Kafe Kita', '2024 – Sekarang', profile.email]) {
    assert.ok(html.includes(value));
  }
  assert.doesNotMatch(html, /0812345678|Tidak tersedia/);
  assert.doesNotMatch(resumeHtml(profile, [], ''), /private@example.org|<h2>Profil/);
});

test('isi dari pengguna tidak dijalankan sebagai HTML dalam PDF', () => {
  const html = resumeHtml({ ...profile, name: '<img src="url">', skills: ['<b>Skill</b>'] }, [], '<script>alert(1)</script>');
  assert.doesNotMatch(html, /<script|<img|<b>/);
  assert.match(html, /&lt;script&gt;/);
});
test('Tema Navy hanya diterapkan pada ekspor pilihan pengguna', () => {
  const standard = resumeHtml(profile, [], '');
  const navy = resumeHtml(profile, [], '', true);
  assert.doesNotMatch(standard, /#152b50/);
  assert.match(navy, /#152b50/);
  assert.equal(standard.split('</style>')[1], navy.split('</style>')[1]);
});
