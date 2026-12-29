import type { Thread } from './chats';

export interface Room {
  id: string; worker: string; employer: string; worker_name: string; company: string; title: string;
  last_seq: number; worker_read: number; employer_read: number; updated: string;
}
export interface MessageRow {
  conversation: string; seq: number; sender: string; sent: string; body: string; request_id: string;
}
export function syncedThreads(rooms: Room[], messages: MessageRow[], account: string, previous: Pick<Thread, 'id' | 'draft' | 'operation'>[]): Thread[] {
  const groups = new Map<string, Map<number, MessageRow>>();
  for (const row of messages) {
    const group = groups.get(row.conversation) ?? new Map<number, MessageRow>();
    group.set(row.seq, row);
    groups.set(row.conversation, group);
  }
  const cache = new Map(previous.map(t => [t.id, t]));
  return rooms.filter(r => [r.worker,r.employer].includes(account)).map(room => {
    const worker = room.worker === account;
    const name = worker ? room.company : room.worker_name;
    const old = cache.get(room.id);
    const rows = Array.from(groups.get(room.id)?.values() ?? []).filter(row => row.seq <= room.last_seq)
      .sort((a,b) => a.seq - b.seq);
    const sent = !!old?.operation && rows.some(row => row.sender === account && row.request_id === old.operation);
    return {
      id: room.id, name, jobTitle: room.title, updatedAt: Date.parse(room.updated),
      initials: name.trim().split(/\s+/).slice(0,2).map(word => word[0]).join('').toUpperCase(),
      unread: (worker ? room.worker_read : room.employer_read) < room.last_seq,
      draft: sent ? '' : old?.draft ?? '', operation: sent ? undefined : old?.operation,
      messages: rows.map(row => ({
        id: String(row.seq), from: row.sender === account ? 'me' : 'them', text: row.body,
        time: new Date(row.sent).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      })),
    };
  });
}
