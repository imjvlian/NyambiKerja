import type { ProjectPost } from './projectSync';
import type { Submission } from './recruitment';

// Never turn an invalid detail link into an unfiltered list.
export function detailId(value: unknown) {
  return typeof value === 'string' && value.trim() === value ? value : '';
}

export function applicantDetails(owned: Submission[], id: string) {
  if (!id) return [];
  const exact = owned.find(item => item.id === id);
  return exact ? [exact] : owned.filter(item => item.owner === id);
}

export function freelancerDetails(posts: ProjectPost[], id: string) {
  if (!id) return [];
  const services = posts.filter(post => post.active && post.side === 'worker');
  const match = services.find(post => post.id === id) ?? services.find(post => post.author === id);
  return match ? [match] : [];
}
