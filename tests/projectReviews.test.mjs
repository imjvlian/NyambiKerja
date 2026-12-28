import assert from 'node:assert/strict';
import test from 'node:test';
import { addProjectReview, freelancerReviews, withReviews } from '../src/utils/projectReviews.ts';

const project = { id: 'p1', freelancerId: 'fl-1', status: 'completed', scope: 'detail privat' };
const person = { id: 'fl-1', ratingAvg: 4.8, ratingCount: 12 };

test('Hanya proyek selesai menerima rating 1–5 dan ulasan tanpa email hingga 500 karakter', () => {
  for (const status of ['pending', 'declined', 'agreed', 'active', 'submitted', 'revision']) {
    const unfinished = { ...project, status };
    assert.equal(addProjectReview(unfinished, 'worker', 4, '', 1), unfinished);
  }
  for (const stars of [0, 6, -1, 2.5, NaN, '4']) {
    assert.equal(addProjectReview(project, 'worker', stars, '', 1), project);
  }
  assert.equal(addProjectReview(project, 'worker', 2, 'x'.repeat(501), 1), project);
  assert.equal(addProjectReview(project, 'employer', 2, 'Email nama@example.com', 1), project);
  assert.equal(addProjectReview(project, 'worker', 1, 'x'.repeat(500), 1).reviews.worker.stars, 1);
});

test('Kedua pihak memberi ulasan satu kali secara independen tanpa mengubah data lama', () => {
  const first = addProjectReview(project, 'worker', 5, '   Lancar  ', 1);
  assert.deepEqual(first.reviews.worker, { stars: 5, comment: 'Lancar', createdAt: 1 });
  assert.equal(project.reviews, undefined);
  assert.equal(addProjectReview(first, 'worker', 1, 'Ganti', 2), first);
  const second = addProjectReview(first, 'employer', 3, '', 3);
  assert.deepEqual(second.reviews.worker, first.reviews.worker);
  assert.equal(first.reviews.employer, undefined);
  assert.equal(second.reviews.employer.stars, 3);
  assert.equal(addProjectReview(second, 'employer', 5, 'Ganti', 4), second);
});

test('Profil menampilkan ulasan pemberi kerja terbaru dahulu tanpa memuat detail privat', () => {
  const first = addProjectReview(project, 'employer', 1, 'A', 1);
  const second = addProjectReview({ ...project, id: 'p2' }, 'employer', 4, 'B', 2);
  const projects = [
    first, second, addProjectReview({ ...project, id: 'p3' }, 'worker', 3, 'C', 3),
    { ...first, freelancerId: 'fl-2' }, { ...second, status: 'submitted' },
  ];
  assert.deepEqual(freelancerReviews(person.id, projects), [
    { id: 'p2', stars: 4, comment: 'B', createdAt: 2 },
    { id: 'p1', stars: 1, comment: 'A', createdAt: 1 },
  ]);
  assert.deepEqual(withReviews(person, projects), { ...person, ratingAvg: 4.5, ratingCount: 14 });
  assert.equal(withReviews(person, []), person);
  assert.equal(withReviews({ ...person, ratingCount: 0, ratingAvg: 0 }, [first]).ratingAvg, 1);
});
