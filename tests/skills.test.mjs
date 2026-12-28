import assert from 'node:assert/strict';
import test from 'node:test';
import { addSkills, readSkills, skillLevels, skillProfile, toggleLevel } from '../src/utils/skills.ts';
import { profileCompletion } from '../src/utils/profileCompletion.ts';

test('daftar lama tetap tanpa tingkat dan nama keahlian tetap bisa dipakai untuk rekomendasi', () => {
  const names = ['React Native', 'TypeScript', 'Figma'];
  const original = readSkills(names);
  assert.deepEqual(skillProfile(original), { skills: names, skillRatings: [] });
  for (const level of skillLevels) {
    const saved = skillProfile(toggleLevel(original, 'Figma', level));
    assert.deepEqual(saved.skills, names);
    assert.equal(readSkills(saved.skills, saved.skillRatings)[2].level, level);
    assert.deepEqual(profileCompletion(null, saved.skills), profileCompletion(null, names));
  }
  assert.equal(original[2].level, undefined);
});

test('tambah banyak keahlian, abaikan duplikat dan pertahankan tingkat yang dipilih', () => {
  const first = toggleLevel(readSkills(['React Native']), 'React Native', 'Ahli');
  const result = addSkills(first, ' react   native, Excel, ,excel, C++, C# ');
  assert.deepEqual(skillProfile(result), {
    skills: ['Excel', 'C++', 'C#', 'React Native'],
    skillRatings: [{ name: 'React Native', level: 'Ahli' }],
  });
});

test('pindah tingkat, hapus keahlian dan batalkan tingkat tanpa memengaruhi yang lain', () => {
  const list = readSkills(['Figma', 'Excel', 'CSS']);
  const first = toggleLevel(toggleLevel(list, 'Figma', 'Ahli'), 'Excel', 'Pemula');
  const changed = toggleLevel(first, 'Excel', 'Mahir');
  assert.equal(changed[1].level, 'Mahir');
  const remaining = changed.filter(item => item.name !== 'Figma');
  assert.deepEqual(skillProfile(remaining).skillRatings, [{ name: 'Excel', level: 'Mahir' }]);
  assert.deepEqual(skillProfile(toggleLevel(remaining, 'Excel', 'Mahir')).skillRatings, []);
  assert.equal(addSkills(remaining, 'Figma')[0].level, undefined);
});
