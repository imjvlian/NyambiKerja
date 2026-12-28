import type { ChatMessage } from '../types/index';

export interface Thread {
  id: string;
  name: string;
  initials: string;
  jobTitle: string;
  unread: boolean;
  messages: ChatMessage[];
  updatedAt: number;
  draft: string;
  replyAt?: number;
  operation?: string;
}

type Example = Omit<Thread, 'name' | 'updatedAt' | 'draft'> & ({ worker: string } | { company: string });

export function initialThreads(examples: Example[]): Thread[] {
  return examples.map(item => ({
    ...item, name: 'worker' in item ? item.worker : item.company, draft: '', updatedAt: 0,
  }));
}

export type ChatAction =
  | { type: 'read' }
  | { type: 'draft'; text: string }
  | { type: 'send' }
  | { type: 'reply' };

export function changeThread(thread: Thread, action: ChatAction, now: number): Thread {
  if (action.type === 'read') return thread.unread ? { ...thread, unread: false } : thread;
  if (action.type === 'draft') return { ...thread, operation: undefined, draft: action.text.slice(0, 2000) };
  const reply = action.type === 'reply';
  if (reply && (!thread.replyAt || now < thread.replyAt)) return thread;
  const text = reply ? 'Terima kasih, pesan Anda sudah diterima. (Balasan otomatis)' : thread.draft.trim();
  if (!text) return thread;
  const message: ChatMessage = {
    id: `m-${now}-${thread.messages.length}`, from: reply ? 'them' : 'me', text,
    time: new Date(now).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
  };
  return {
    ...thread, messages: [...thread.messages, message], draft: reply ? thread.draft : '',
    unread: reply, updatedAt: now, replyAt: reply ? undefined : now + 1500,
  };
}

export function updateInbox(threads: Thread[], id: string, action: ChatAction, now: number) {
  const current = threads.find(t => t.id === id);
  if (!current) return threads;
  const next = changeThread(current, action, now);
  if (next === current) return threads;
  const updated = threads.map(t => t === current ? next : t);
  return updated.sort((a, b) => b.updatedAt - a.updatedAt);
}

export interface Topic {
  kind: 'job' | 'applicant' | 'submission' | 'project' | 'freelancer';
  reference: string;
  name: string;
  title: string;
}

export function startThread(threads: Thread[], topic: Topic, now: number) {
  const id = topic.kind + '-' + topic.reference;
  const existing = threads.find(t => t.id === id);
  if (existing) return { id, threads };
  // Only reuse sample chats for their matching catalog records.
  const sample = threads.find(t =>
    ((topic.kind === 'job' && /^chat-\d+$/.test(t.id)) ||
      (topic.kind === 'applicant' && /^c\d+$/.test(t.id))) &&
    t.name === topic.name && t.jobTitle === topic.title);
  if (sample) return { id: sample.id, threads };
  const initials = topic.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  const thread: Thread = {
    id, initials, name: topic.name, jobTitle: topic.title, messages: [], draft: '', updatedAt: now, unread: false,
  };
  return { id, threads: [thread, ...threads] };
}
