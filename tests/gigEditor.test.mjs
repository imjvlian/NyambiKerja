import assert from 'node:assert/strict';
import test from 'node:test';
import { gigBudget, gigError, gigFromDraft } from '../src/utils/gigEditor.ts';

const input = {
  title: ' Survei ', description: 'Uji formulir', steps: ' Isi formulir \r\n \n Simpan hasil ',
  proofRequired: 'Tangkapan layar', platform: 'other', reward: '2.500', quota: '4', timeLimitMinutes: '60',
};
const gig = gigFromDraft(input, ' Studio ');

test('Tugas baru menggunakan kuota penuh, langkah bersih dan imbalan per pekerja', () => {
  assert.equal(gig.id, '');
  assert.equal(gig.employerName, 'Studio');
  assert.equal(gig.title, 'Survei');
  assert.deepEqual(gig.steps, ['Isi formulir', 'Simpan hasil']);
  assert.equal(gig.timeLimitMinutes, 60);
  assert.equal(gig.reward, 2500);
  assert.equal(gig.remainingQuota, 4);
  assert.equal(gigBudget(gig.reward, gig.quota), 10000);
  assert.equal(gigError(gig, 10000), '');
});

test('Tolak tugas tanpa bukti, langkah, platform, perusahaan atau rincian', () => {
  for (const field of ['title', 'description', 'steps', 'proofRequired', 'platform']) {
    assert.ok(gigError(gigFromDraft({ ...input, [field]: ' ' }, 'Studio'), 10000));
  }
  assert.ok(gigError({ ...gig, steps: ['Sama', 'Sama'] }, 10000));
  assert.ok(gigError({ ...gig, employerName: ' ' }, 10000));
});

test('Tolak anggaran yang melampaui saldo, kuota dan durasi tidak valid', () => {
  assert.ok(gigError(gig, 9999));
  assert.equal(gigBudget(Number.MAX_SAFE_INTEGER, 2), 0);
  assert.ok(gigError({ ...gig, remainingQuota: 5 }, 10000));
  for (const field of ['reward', 'quota', 'timeLimitMinutes']) {
    for (const value of ['0', '-1', '1.5', '1e3', 'Infinity']) {
      assert.ok(gigError(gigFromDraft({ ...input, [field]: value }, 'Studio'), 10000));
    }
  }
});
