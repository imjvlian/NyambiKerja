import type { Project, Side } from './projects';

export function remainingRevisions(project: Project) {
  const used = project.deliveries?.filter(entry => entry.revisionReason).length ?? 0;
  return Math.max(0, project.revisions - used);
}

type Decision = { type: 'approve' } | { type: 'revise'; reason: string };

export function reviewDelivery(project: Project, side: Side, decision: Decision, now = Date.now()): Project {
  const entries = project.deliveries ?? [];
  const latest = entries.at(-1);
  if (side !== 'employer' || project.status !== 'submitted' || !latest || latest.reviewedAt != null) {
    return project;
  }
  const reviewed = { ...latest, reviewedAt: now };
  if (decision.type === 'revise') {
    const reason = decision.reason.trim();
    if (!remainingRevisions(project) || !reason || reason.length > 500) return project;
    reviewed.revisionReason = reason;
  }
  return {
    ...project,
    status: decision.type === 'approve' ? 'completed' : 'revision',
    deliveries: [...entries.slice(0, -1), reviewed],
  };
}
