import type { Project, Side } from './projects';

export type ProjectPost = {
  id: string; author: string; author_name: string; side: Side; title: string; scope: string;
  price: number; days: number; revisions: number; active: boolean;
};

export type ProjectRow = { id: string; worker: string; employer: string; version: number; payload: Project };

export function accountProject(row: ProjectRow, account: string, owner: string): Project {
  if (row.worker !== account && row.employer !== account) throw Error('Wrong participant');
  return { ...row.payload, id: row.id, owner, freelancerId: '', version: row.version };
}

// Only send the requested action. The server determines the actor, timestamp and new state.
export function projectAction(current: Project, next: Project, side: Side) {
  if (current.id !== next.id || current.version !== next.version || current === next) return;
  if (current.status === 'pending') {
    if (current.price !== next.price) return { op: 'counter', price: next.price };
    if (next.status === 'agreed' || next.status === 'declined') return { op: next.status };
  }
  if (current.status === 'agreed' && next.signatures?.[side] !== current.signatures?.[side]) return { op: 'sign' };
  if (current.status === 'active' && next.status === 'active') {
    const index = [0, 1, 2].find(i => !!next.completedSteps?.includes(i) !== !!current.completedSteps?.includes(i));
    if (index !== undefined) return { op: 'step', index };
  }
  const last = next.deliveries?.at(-1);
  if (last && next.status === 'submitted') return { op: 'deliver', url: last.url, note: last.note };
  if (current.status === 'submitted') {
    if (next.status === 'revision') return { op: 'revision', note: last?.revisionReason };
    if (next.status === 'completed') return { op: 'completed' };
  }
  const review = next.reviews?.[side];
  if (current.status === 'completed' && review) return { op: 'review', stars: review.stars, note: review.comment };
}
