import type { Href } from 'expo-router';
import type { GigClaim, Job, WalletTransaction } from '../types/index';
import type { Proof } from './taskSync';
import type { Thread } from './chats';
import type { Project } from './projects';
import type { Stage, Submission } from './recruitment';

export type Category = 'Chat' | 'Lamaran' | 'Proyek' | 'Lowongan' | 'Tugas' | 'Saldo';

interface Example {
  id: string;
  title: string;
  desc: string;
  time: string;
  unread: boolean;
}

export interface Notice extends Example {
  category: Category;
  href: Href;
  threadId?: string;
  example?: boolean;
  at: number;
}

const destinations: Record<string, { category: Category; href: Href }> = {
  n1: { category: 'Lamaran', href: '/(jobseeker)/applications' },
  n2: { category: 'Saldo', href: '/(jobseeker)/wallet' },
  n3: { category: 'Tugas', href: '/(jobseeker)/gigs' },
  e1: { category: 'Lamaran', href: '/(employer)/applicants' },
  e2: { category: 'Tugas', href: '/(employer)/proofs' },
  e3: { category: 'Saldo', href: '/(employer)/wallet' },
};

interface Sources {
  account: string;
  employer: boolean;
  applicantKey?: string;
  projects: Project[];
  transactions?: WalletTransaction[];
  claims?: Record<string, GigClaim>;
  proofs?: Proof[];
  submissions: Submission[];
  alerts: { id: string; job: Job }[];
  threads: Thread[];
  examples: Example[];
  readIds: string[];
  projectLabels: Record<Project['status'], string>;
  stageLabels: Record<Stage, string>;
}

const dateTime = (at: number) => new Date(at).toLocaleString('id-ID', {
  dateStyle: 'medium', timeStyle: 'short',
});

// One current update per record. A newer update must not inherit the old read flag.
export function buildNotices(s: Sources): Notice[] {
  if (!s.account) return [];
  const result: Notice[] = [];
  const read = new Set(s.readIds);

  const tasks = s.employer ? s.proofs ?? [] :
    Object.entries(s.claims ?? {}).map(([gigId, claim]) => ({ gigId, claim }));
  for (const { gigId, claim } of tasks) {
    if (s.employer && claim.status !== 'submitted') continue;
    if (claim.status === 'claimed' || claim.status === 'expired') continue;
    const id = [s.account, 'task', gigId, claim.proofId ?? claim.startedAt, claim.status].join(':');
    const desc = claim.status === 'verified' ? 'Bukti diterima' : claim.status === 'rejected'
      ? 'Bukti ditolak' : s.employer ? 'Bukti perlu ditinjau' : 'Menunggu verifikasi';
    result.push({ id, category: 'Tugas', title: claim.title, desc, at: claim.startedAt,
      time: 'Diambil ' + dateTime(claim.startedAt), unread: !read.has(id),
      href: s.employer ? '/(employer)/proofs' : '/(jobseeker)/gigs' });
  }

  for (const thread of s.threads) {
    if (!thread.unread) continue;
    const last = thread.messages.at(-1);
    result.push({
      id: 'chat:' + thread.id + ':' + last?.id, threadId: thread.id, category: 'Chat',
      title: thread.name, desc: thread.jobTitle, unread: true,
      at: thread.updatedAt, time: thread.updatedAt ? dateTime(thread.updatedAt) : last?.time ?? '',
      href: s.employer
        ? { pathname: '/(employer)/chat/[id]', params: { id: thread.id } }
        : { pathname: '/(jobseeker)/chat/[id]', params: { id: thread.id } },
    });
  }

  for (const tx of s.transactions ?? []) {
    if (!tx.createdAt) continue;
    const at = tx.reviewedAt ?? tx.createdAt;
    const id = s.account + ':wallet:' + tx.id + ':' + tx.status;
    const desc = tx.status === 'pending' ? 'Menunggu persetujuan admin'
      : tx.status === 'rejected' ? 'Ditolak · Saldo dikembalikan'
      : tx.kind === 'credit' ? 'Saldo masuk' : 'Saldo keluar';
    result.push({
      id, category: 'Saldo', title: tx.description, desc, at, time: dateTime(at), unread: !read.has(id),
      href: s.employer ? '/(employer)/wallet' : '/(jobseeker)/wallet',
    });
  }

  for (const project of s.projects) {
    if (project.owner !== s.account) continue;
    const at = project.updatedAt ?? project.createdAt;
    const id = `${s.account}:project:${project.id}:${at}:${project.status}`;
    result.push({
      id, category: 'Proyek', title: project.title, at, time: dateTime(at),
      desc: s.projectLabels[project.status], unread: !read.has(id),
      href: { pathname: '/projects', params: { projectId: project.id } },
    });
  }

  for (const item of s.submissions) {
    if (!s.employer && (!s.applicantKey || item.owner !== s.applicantKey)) continue;
    const latest = item.events?.at(-1);
    const at = latest?.at ?? item.submittedAt;
    const stage = latest?.stage ?? 'submitted';
    const id = `${s.account}:application:${item.id}:${at}:${stage}`;
    result.push({
      id, category: 'Lamaran', title: item.title, at, time: dateTime(at),
      desc: (s.employer ? (stage === 'withdrawn' ? 'Pelamar' : item.name) : item.company) + ' · ' + s.stageLabels[stage],
      unread: !read.has(id), href: s.employer ? '/(employer)/applicants' : '/(jobseeker)/applications',
    });
  }

  if (!s.employer) {
    for (const { id, job } of s.alerts) {
      const at = Date.parse(job.publishedAt) || 0;
      result.push({
        id, category: 'Lowongan', title: job.title, desc: job.company + ' · ' + job.location,
        unread: !read.has(id), at, time: at ? 'Terbit ' + new Date(at).toLocaleDateString('id-ID') : '',
        href: { pathname: '/(jobseeker)/job/[id]', params: { id: job.id } },
      });
    }
  }

  result.sort((a, b) => b.at - a.at);
  for (const item of s.examples) {
    const target = destinations[item.id];
    if (!target) continue;
    const id = s.account + ':example:' + item.id;
    result.push({ ...item, ...target, id, example: true, at: 0, unread: item.unread && !read.has(id) });
  }
  return result;
}

export function readTargets(items: Notice[]) {
  const ids: string[] = [];
  const threads: string[] = [];
  for (const item of items) {
    if (!item.unread) continue;
    if (item.threadId) threads.push(item.threadId);
    else ids.push(item.id);
  }
  return { ids, threads };
}
