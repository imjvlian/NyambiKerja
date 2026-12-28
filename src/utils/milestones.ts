import type { Project, Side } from './projects';

export const milestones = [
  'Ruang lingkup dikonfirmasi',
  'Draf pekerjaan selesai',
  'Hasil akhir diperiksa',
];

export function progressPercent(project: Project) {
  const count = milestones.filter((_, index) => project.completedSteps?.includes(index)).length;
  return Math.round(100 * count / milestones.length);
}

export function toggleMilestone(project: Project, side: Side, index: number): Project {
  if (side !== 'worker' || project.status !== 'active' || !Number.isInteger(index) || !milestones[index]) {
    return project;
  }
  const steps = project.completedSteps ?? [];
  const completedSteps = steps.includes(index)
    ? steps.filter(step => step !== index)
    : [...steps, index];
  return { ...project, completedSteps };
}
