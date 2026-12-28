import type { Gig } from '../types/index';
import type { Wallet } from './wallet';
import type { Catalog } from './catalog';
import { gigError } from './gigEditor.ts';

export function ownsGig(catalog: Catalog, owner: string, id: string) {
  return id.startsWith('gig-') || !!catalog.tasks?.some(row => row.gig.id === id && row.owner === owner);
}

export function publishTask(catalog: Catalog, owner: string, input: Gig, balance: number, now: number) {
  if (!owner || input.id || gigError(input, balance)) return;
  const gig = { ...input, remainingQuota: input.quota, id: 'task-' + now + '-' + Math.random().toString(36).slice(2) };
  return { ...catalog, tasks: [{ owner, gig, active: true }, ...catalog.tasks ?? []] };
}

type Claims = Pick<Wallet, 'gigClaims'>;

export function tasks(catalog: Catalog, samples: Gig[], wallets: Record<string, Claims>, current: Claims, now: number) {
  const used = new Map<string, number>();
  for (const wallet of [...Object.values(wallets), current]) {
    for (const [id, claim] of Object.entries(wallet.gigClaims)) {
      if (claim.status === 'verified' || claim.status === 'submitted' ||
        (claim.status === 'claimed' && claim.deadlineAt > now)) used.set(id, (used.get(id) ?? 0) + 1);
    }
  }
  const rows = [...catalog.tasks ?? [], ...samples.map(gig => ({ gig, active: true, owner: '' }))];
  return rows.map(({ gig, active }) => ({
    ...gig, active, remainingQuota: Math.max(0, gig.remainingQuota - (used.get(gig.id) ?? 0)),
  }));
}

export function pendingProofs(catalog: Catalog, owner: string, wallets: Record<string, Claims>) {
  return Object.entries(wallets).flatMap(([worker, wallet]) =>
    Object.entries(wallet.gigClaims).filter(([id, claim]) => claim.status === 'submitted' && ownsGig(catalog, owner, id))
      .map(([gigId, claim]) => ({ worker, gigId, claim })));
}
