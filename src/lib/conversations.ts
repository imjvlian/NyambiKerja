import { clientFor } from './media';
import { syncedThreads, type Room, type MessageRow } from '@/utils/chatSync';
import { useAppStore } from '@/store/useAppStore';

let revision = 0;
export async function refreshInbox() {
  const account = useAppStore.getState().user?.authId;
  if (!account) return;
  const request = ++revision;
  try {
    const client = await clientFor(account);
    async function pages<T>(table: string, key: string, second?: string) {
      const rows: T[] = [];
      for (;;) {
        const query = client.from(table).select('*').order(key);
        if (second) query.order(second);
        const { data, error } = await query.range(rows.length, rows.length + 199);
        if (error) throw error;
        rows.push(...data as T[]);
        if (data.length < 200) return rows;
      }
    }
    const rooms = await pages<Room>('conversations', 'id');
    const [messages, notices] = await Promise.all([
      pages<MessageRow>('chat_messages','conversation','seq'), pages<{ notice: string }>('notice_reads','notice'),
    ]);
    const state = useAppStore.getState();
    if (state.user?.authId !== account || request !== revision) return;
    const owner = state.walletOwner;
    const threads = syncedThreads(rooms,messages,account,state.pendingDrafts ?? state.inboxes[owner] ?? []).sort((a,b) => b.updatedAt-a.updatedAt);
    useAppStore.setState({
      chatSync: 'ready', inboxes: { [owner]: threads }, pendingDrafts: undefined,
      readNotificationIds: Array.from(new Set([...state.readNotificationIds,...notices.map(n => n.notice)])),
    });
  } catch {
    if (request === revision && useAppStore.getState().user?.authId === account) useAppStore.setState({ chatSync: 'failed' });
  }
}

const pending = new Set<string>();
export async function chatAction(account: string, id: string, send: boolean) {
  const state = useAppStore.getState();
  const owner = state.walletOwner;
  const items = state.inboxes[owner] ?? [];
  const thread = items.find(t => t.id === id);
  const key = account + id + (send ? 'send' : 'read-' + thread?.messages.at(-1)?.id);
  if (!thread || state.user?.authId !== account || pending.has(key)) return;
  pending.add(key);
  try {
    const operation = thread.operation ?? Date.now() + '-' + Math.random().toString(36).slice(2);
    if (send) {
      if (!thread.draft.trim()) return;
      useAppStore.setState({ inboxes: { [owner]: items.map(t => t.id === id ? { ...t, operation } : t) } });
    }
    const client = await clientFor(account);
    const { error } = send
      ? await client.rpc('send_chat', { target: id, operation, message: thread.draft.trim() })
      : await client.rpc('read_chat', { target: id, seen: Number(thread.messages.at(-1)?.id ?? 0) });
    if (error) throw error;
    await refreshInbox();
    return true;
  } catch {
    if (useAppStore.getState().user?.authId === account) useAppStore.setState({ chatSync: 'failed' });
    return false;
  } finally {
    pending.delete(key);
  }
}

export async function syncReads(account: string, ids: string[]) {
  try {
    const client = await clientFor(account);
    const { error } = await client.from('notice_reads').upsert(ids.map(notice => ({ notice })),
      { onConflict: 'account,notice', ignoreDuplicates: true });
    if (error) throw error;
    if (useAppStore.getState().user?.authId === account) useAppStore.getState().markNotificationsRead(ids);
  } catch {
    if (useAppStore.getState().user?.authId === account) useAppStore.setState({ chatSync: 'failed' });
  }
}
