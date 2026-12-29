import test from 'node:test';
import assert from 'node:assert/strict';
import { rankProjectPosts } from '../src/utils/rankProjectPosts.ts';

const post = (id, author, overrides = {}) => ({
  id, author, author_name: author, title: 'Logo', scope: 'Desain', active: true, side: 'worker', ...overrides,
});
const posts = [
  post('organic', 'z'),
  post('b1', 'b'),
  post('a1', 'a', { title: 'Poster', scope: 'Logo dan ilustrasi' }),
  post('a2', 'a'),
  post('closed', 'c', { active: false }),
  post('job', 'company', { side: 'employer' }),
];
const ids = rows => rows.map(row => row.id);

test('Keahlian dan kota di publikasi harus sama-sama cocok sebelum promosi', () => {
  const services = [
    post('remote', 'a', { scope: 'Surabaya' }),
    post('local', 'b', { scope: 'Bandung' }),
    post('local-boost', 'c', { scope: 'Bandung dan Cimahi' }),
  ];
  assert.deepEqual(ids(rankProjectPosts(services, 'employer', 'logo  BANDUNG', ['a','c'], 0)),
    ['local-boost', 'local']);
});

test('Rotasi per pekerja konsisten meski jumlah layanan dan urutan data Boost berbeda', () => {
  const turns = [0, 1, 2, 3].map(slot =>
    rankProjectPosts(posts, 'employer', '', ['b', 'b', 'a', 'c', 'company'], slot)[0].id);
  assert.deepEqual(turns, ['a1', 'b1', 'a1', 'b1']);
  assert.deepEqual(ids(posts), ['organic', 'b1', 'a1', 'a2', 'closed', 'job']);
});

test('Hanya satu layanan dipindah, judul lebih relevan dari deskripsi dan urutan lainnya tetap', () => {
  const result = rankProjectPosts([...posts, posts[3]], 'employer', ' LoGo ', ['b', 'a'], 0);
  assert.deepEqual(ids(result), ['a2', 'organic', 'b1', 'a1']);
});

test('Boost tetap mengikuti pencarian nama dan deskripsi serta tidak menyisipkan hasil di luar kata kunci', () => {
  assert.deepEqual(ids(rankProjectPosts(posts, 'employer', 'b', ['a', 'b'], 0)), ['b1']);
  assert.deepEqual(ids(rankProjectPosts(posts, 'employer', 'ilustrasi', ['b'], 0)), ['a1']);
  assert.deepEqual(rankProjectPosts(posts, 'employer', 'musik', ['a', 'b'], 0), []);
});

test('Tanpa Boost atau saat pekerja mencari proyek, urutan hasil tetap', () => {
  assert.deepEqual(ids(rankProjectPosts(posts, 'employer', '', [], 3)), ['organic', 'b1', 'a1', 'a2']);
  const jobs = [...posts, post('second', 'x', { side: 'employer' })];
  assert.deepEqual(ids(rankProjectPosts(jobs, 'worker', 'logo', ['x'], 0)), ['job', 'second']);
});
