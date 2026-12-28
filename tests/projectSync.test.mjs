import test from 'node:test';
import assert from 'node:assert/strict';
import { accountProject, projectAction } from '../src/utils/projectSync.ts';
import { respond, signProject } from '../src/utils/projects.ts';
import { toggleMilestone } from '../src/utils/milestones.ts';
import { submitDelivery } from '../src/utils/deliveries.ts';
import { reviewDelivery } from '../src/utils/approvals.ts';
import { addProjectReview } from '../src/utils/projectReviews.ts';

const row = { id: 'id', version: 0, employer: 'firm', worker: 'worker',
  payload: { creator: 'worker', status: 'pending', price: 100, createdAt: 1, days: 3, revisions: 1 } };
const project = accountProject(row, 'worker', 'job_seeker/worker');

test('Akun di luar proyek tidak menerima data dan aksi lama diabaikan', () => {
  assert.throws(() => accountProject(row, 'outside', 'demo'));
  assert.equal(projectAction(project, { ...project, version: 2 }, 'worker'), undefined);
  assert.equal(projectAction(project, project, 'worker'), undefined);
});

test('Perubahan proyek hanya mengirim aksi sesuai peran tanpa waktu atau identitas dari perangkat', () => {
  let current = project;
  function run(next, side, expected) {
    assert.deepEqual(projectAction(current, next, side), expected);
    current = next;
  }
  run(respond(current, 'employer', 'counter', '200'), 'employer', { op: 'counter', price: 200 });
  run(respond(current, 'worker', 'agree'), 'worker', { op: 'agreed' });
  for (const side of ['worker','employer']) run(signProject(current,side), side, { op: 'sign' });
  for (const index of [0,1,2]) run(toggleMilestone(current,'worker',index), 'worker', { op: 'step', index });
  const url = 'https://example.invalid/file';
  run(submitDelivery(current,'worker',url,'hasil'), 'worker', { op: 'deliver', url, note: 'hasil' });
  run(reviewDelivery(current,'employer',{type:'approve'}), 'employer', { op: 'completed' });
  run(addProjectReview(current,'worker',4,'Baik',10), 'worker', { op: 'review', stars:4, note:'Baik' });
});
