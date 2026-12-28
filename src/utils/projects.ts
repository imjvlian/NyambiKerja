import type { Delivery } from './deliveries';
import type { AppUser } from '../types/index';
import type { ServicePackage } from './servicePackages';

export type Side = 'employer' | 'worker';
export interface Project {
  version?: number;
  id: string;
  owner: string;
  creator: Side;
  freelancerId: string;
  worker: string;
  employer: string;
  packageId: string;
  title: string;
  scope: string;
  brief: string;
  days: number;
  revisions: number;
  price: number;
  signatures?: Partial<Record<Side, number>>;
  startedAt?: number;
  dueAt?: number;
  reviews?: Partial<Record<Side, { stars: number; comment: string; createdAt: number }>>;
  deliveries?: Delivery[];
  completedSteps?: number[];
  bids?: { by: Side; price: number; at: number }[];
  createdAt: number;
  updatedAt?: number;
  status: 'pending' | 'declined' | 'agreed' | 'active' | 'submitted' | 'revision' | 'completed';
}

export const statusLabels = {
  pending: 'Penawaran', declined: 'Ditolak', agreed: 'Harga disepakati',
  active: 'Dikerjakan', submitted: 'Menunggu tinjauan', revision: 'Perlu revisi', completed: 'Selesai',
};

export const otherSide = (side: Side): Side => side === 'worker' ? 'employer' : 'worker';
export const ownerKey = (user: AppUser) => user.role + '/' + (user.authId ?? user.email.trim().toLowerCase());

export function parsePrice(value: string) {
  const digits = value.trim();
  return /^[1-9]\d{0,11}$/.test(digits) ? Number(digits) : 0;
}

export function makeOffer(user: AppUser, pkg: ServicePackage, freelancerId: string, name: string,
  brief: string, amount: string, now = Date.now()): Project | null {
  const price = parsePrice(amount);
  if (!price || brief.trim().length < 10 || brief.trim().length > 600 || user.role === 'admin') return null;
  const creator = user.role === 'employer' ? 'employer' : 'worker';
  if (creator === 'employer' && (!freelancerId || !name)) return null;
  return {
    id: 'project-' + now, owner: ownerKey(user), creator, createdAt: now,
    freelancerId: creator === 'worker' ? '' : freelancerId,
    worker: creator === 'worker' ? user.name : name,
    employer: creator === 'employer' ? user.name : 'Studio Nusantara (demo)',
    packageId: pkg.id, title: pkg.title, scope: pkg.scope, days: pkg.days, revisions: pkg.revisions,
    brief: brief.trim(), price, status: 'pending',
  };
}

export function canAdd(projects: Project[], next: Project) {
  return !projects.some(item => item.id === next.id || (
    item.owner === next.owner && item.packageId === next.packageId &&
    item.freelancerId === next.freelancerId && item.brief === next.brief && item.status === 'pending'
  ));
}

export function bidHistory(project: Project) {
  return project.bids ?? [{ by: project.creator, price: project.price, at: project.createdAt }];
}

export function respond(project: Project, side: Side, action: 'agree' | 'decline' | 'counter',
  input = '', at = Date.now()): Project {
  const bids = bidHistory(project);
  if (project.status !== 'pending' || bids.at(-1)?.by === side) return project;
  if (action !== 'counter') return { ...project, status: action === 'agree' ? 'agreed' : 'declined' };
  const price = parsePrice(input);
  if (!price || price === project.price) return project;
  return { ...project, price, bids: [...bids, { by: side, price, at }] };
}

export function signProject(project: Project, side: Side, at = Date.now()): Project {
  if (project.status !== 'agreed' || project.signatures?.[side] != null) return project;
  const signatures = { ...project.signatures, [side]: at };
  if (signatures[otherSide(side)] == null) return { ...project, signatures };
  return { ...project, signatures, status: 'active', startedAt: at, dueAt: at + project.days * 86400000 };
}
