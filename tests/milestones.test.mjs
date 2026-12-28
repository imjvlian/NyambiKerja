import assert from 'node:assert/strict';
import test from 'node:test';
import { progressPercent, toggleMilestone } from '../src/utils/milestones.ts';

const active = Object.freeze({ status: 'active' });

test('progres dapat ditandai dan dikoreksi tanpa mengubah kontrak awal', () => {
  const first = toggleMilestone(active, 'worker', 0);
  const second = toggleMilestone(first, 'worker', 1);
  const third = toggleMilestone(second, 'worker', 2);
  const corrected = toggleMilestone(third, 'worker', 0);
  assert.deepEqual([active, first, second, third, corrected].map(progressPercent), [0, 33, 67, 100, 67]);
  assert.deepEqual(corrected.completedSteps, [1, 2]);
});

test('hanya freelancer pada kontrak aktif dapat mengubah tahapan yang tersedia', () => {
  assert.equal(toggleMilestone(active, 'employer', 0), active);
  for (const index of [-1, 0.5, 3, NaN]) assert.equal(toggleMilestone(active, 'worker', index), active);
  for (const status of ['agreed', 'submitted', 'completed', 'revision']) {
    const other = { status };
    assert.equal(toggleMilestone(other, 'worker', 0), other);
  }
  assert.equal(progressPercent({ completedSteps: [0, 0, 3] }), 33);
});
