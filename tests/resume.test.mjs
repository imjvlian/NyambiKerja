import assert from 'node:assert/strict';
import test from 'node:test';
import { resumeError, resumeLimit, resumeSize } from '../src/utils/resume.ts';
import { profileCompletion } from '../src/utils/profileCompletion.ts';

const header = new TextEncoder().encode('%PDF-');

test('CV PDF hingga 5 MB termasuk ekstensi huruf besar', () => {
  assert.equal(resumeError('CV terbaru.PDF', resumeLimit, header), undefined);
  assert.match(resumeError('cv.pdf', resumeLimit + 1, header), /5 MB/);
  assert.match(resumeError('cv.pdf', 0, new Uint8Array()), /kosong/);
});

test('tolak ekstensi salah dan dokumen tanpa penanda PDF', () => {
  assert.match(resumeError('cv.pdf.exe', 50, header), /PDF/);
  assert.match(resumeError('cv.pdf', 50, new Uint8Array(5)), /PDF/);
  assert.match(resumeError('cv.pdf', 2, header.slice(0, 2)), /PDF/);
});

test('ukuran dibaca dalam KB atau MB dan CV tidak mengubah kelengkapan profil', () => {
  assert.equal(resumeSize(512), '1 KB');
  assert.equal(resumeSize(1536 * 1024), '1,5 MB');
  const profile = { name: 'Ayu', email: 'ayu@example.org' };
  const resume = { name: 'cv.pdf', size: 1536, savedAt: 123 };
  assert.deepEqual(profileCompletion({ ...profile, resume }, []), profileCompletion(profile, []));
});
