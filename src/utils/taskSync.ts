import type { Gig, GigClaim, WalletTransaction } from '../types/index';

type Task = { id: string; employer: string; active: boolean; payload: Gig; remaining: number };
type Claim = { task_id: string; worker: string; status: GigClaim['status']; started: string; deadline: string; proof: string | null };
type Payment = { task_id: string; worker: string; amount: number; paid_at: string };
export type TaskData = { tasks: Task[]; claims: Claim[]; payments: Payment[] };
export type Proof = { worker: string; gigId: string; claim: GigClaim };

export function taskSnapshot(data: TaskData, account: string, owner: string, balance: number, transactions: WalletTransaction[]) {
  const tasks = data.tasks.map(row => ({ owner: row.employer === account ? owner : row.employer, active: row.active,
    gig: { ...row.payload, id: row.id, remainingQuota: row.remaining } }));
  const byId = new Map(tasks.map(row => [row.gig.id, row.gig]));
  const owned = new Set(data.tasks.filter(row => row.employer === account).map(row => row.id));
  const gigClaims: Record<string, GigClaim> = {};
  const proofs: Proof[] = [];
  for (const row of data.claims) {
    const gig = byId.get(row.task_id);
    if (!gig) continue;
    const claim: GigClaim = { status: row.status, title: gig.title, reward: gig.reward,
      startedAt: Date.parse(row.started), deadlineAt: Date.parse(row.deadline), proofId: row.proof ?? undefined };
    if (row.worker === account) gigClaims[gig.id] = claim;
    else if (owned.has(gig.id) && claim.status === 'submitted' && claim.proofId) proofs.push({ worker: row.worker, gigId: gig.id, claim });
  }
  const seen = new Set(transactions.map(t => t.id));
  const entries: WalletTransaction[] = [];
  for (const row of data.payments) {
    if (row.worker !== account && !owned.has(row.task_id)) continue;
    const id = 'task-payment-' + row.task_id + '-' + row.worker;
    if (seen.has(id)) continue;
    seen.add(id);
    const credit = row.worker === account;
    const date = new Date(row.paid_at);
    const title = byId.get(row.task_id)?.title ?? 'Sampingan';
    balance += credit ? row.amount : -row.amount;
    entries.push({ id, amount: row.amount, date: date.toLocaleDateString('id-ID'), createdAt: date.getTime(),
      status: 'approved', kind: credit ? 'credit' : 'debit', description: (credit ? 'Imbalan · ' : 'Pembayaran tugas · ') + title });
  }
  return { tasks, proofs, gigClaims, claimedGigIds: Object.keys(gigClaims), balance, transactions: [...entries, ...transactions] };
}
