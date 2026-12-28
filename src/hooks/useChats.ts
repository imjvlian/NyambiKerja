import { Alert, AppState } from 'react-native';
import { chatAction, refreshInbox } from '@/lib/conversations';
import { clientFor } from '@/lib/media';
import { getSupabase } from '@/lib/supabase';
import { sendLocalNotification } from '@/utils/notifications';
import { useCallback, useEffect } from 'react';
import { CONVERSATIONS, EMPLOYER_CONVERSATIONS } from '@/data/mock';
import { refreshModeration, refreshWallet, refreshProjects, refreshRecruitment, refreshTasks, useAppStore } from '@/store/useAppStore';
import { initialThreads, startThread, type Topic, updateInbox, type ChatAction, type Thread } from '@/utils/chats';
import { ownerKey } from '@/utils/projects';

const examples = {
  employer: initialThreads(EMPLOYER_CONVERSATIONS),
  job_seeker: initialThreads(CONVERSATIONS),
  admin: [] as Thread[],
};

function inbox(state: ReturnType<typeof useAppStore.getState>) {
  return state.user ? state.inboxes[ownerKey(state.user)] ?? (state.user.authId ? examples.admin : examples[state.user.role]) : examples.admin;
}

function dispatch(owner: string, id: string, action: ChatAction) {
  useAppStore.setState(state => {
    if (!state.user || owner !== ownerKey(state.user)) return state;
    const previous = inbox(state);
    const next = updateInbox(previous, id, action, Date.now());
    if (next === previous) return state;
    return { inboxes: { ...state.inboxes, [owner]: next } };
  });
}

export function useChats() {
  const user = useAppStore(s => s.user);
  const owner = user ? ownerKey(user) : '';
  const threads = useAppStore(inbox);
  const account = user?.authId;
  const sync = useAppStore(s => s.chatSync);
  const markRead = useCallback((id: string) => {
    if (account) void chatAction(account, id, false);
    else dispatch(owner, id, { type: 'read' });
  }, [owner, account]);
  const setDraft = useCallback((id: string, text: string) => dispatch(owner, id, { type: 'draft', text }), [owner]);
  const send = useCallback(async (id: string) => {
    if (!account) return dispatch(owner, id, { type: 'send' });
    if (await chatAction(account, id, true) === false) Alert.alert('Pengiriman belum terkonfirmasi', 'Muat ulang chat sebelum mencoba lagi.');
  }, [owner, account]);
  return { threads, connected: !!account, sync: account && sync, employer: user?.role === 'employer', markRead, setDraft, send };
}

// A single timer survives navigation. Pending replies are restored from storage on relaunch.
export function useChatReplies() {
  const account = useAppStore(s => s.user?.authId);
  useEffect(() => {
    if (!account) return;
    const client = getSupabase();
    let timer: ReturnType<typeof setTimeout>;
    function reload() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (useAppStore.getState().user?.authId === account) void refreshInbox();
      }, 200);
    }
    const channel = client.channel('updates-' + account)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, reload)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notice_reads' }, reload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'submissions' }, () => void refreshRecruitment())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'freelance_projects' }, () => void refreshProjects())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'task_claims' }, () => void refreshTasks())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sim_entries' }, () => void refreshWallet())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'job_boosts' }, () => void refreshWallet())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'content_reports' }, () => void refreshModeration())
      .subscribe(status => {
        if (status === 'SUBSCRIBED') {
          reload();
          void refreshProjects(); void refreshRecruitment(); void refreshTasks(); void refreshWallet();
        }
      });
    void refreshInbox();
    const listener = AppState.addEventListener('change', value => { if (value === 'active') reload(); });
    const poll = setInterval(() => { if (AppState.currentState === 'active') reload(); }, 60000);
    return () => {
      listener.remove(); clearTimeout(timer); clearInterval(poll);
      void client.removeChannel(channel);
    };
  }, [account]);
  const owner = useAppStore(s => s.user ? ownerKey(s.user) : '');
  const pending = useAppStore(inbox).filter(t => t.replyAt).sort((a, b) => a.replyAt! - b.replyAt!)[0];
  const id = pending?.id;
  const at = pending?.replyAt;
  useEffect(() => {
    if (!id || !at) return;
    const timer = setTimeout(() => {
      const state = useAppStore.getState();
      if (!state.user || ownerKey(state.user) !== owner) return;
      const before = inbox(state);
      dispatch(owner, id, { type: 'reply' });
      if (before !== inbox(useAppStore.getState())) {
        void sendLocalNotification('Chat simulasi', 'Anda menerima balasan otomatis.', { type: 'chat_message' });
      }
    }, Math.max(0, at - Date.now()));
    return () => clearTimeout(timer);
  }, [owner, id, at]);
}

export async function openThread(topic: Topic) {
  const state = useAppStore.getState();
  if (!state.user || state.user.role === 'admin') return;
  if (state.user.authId) {
    const account = state.user.authId;
    const client = await clientFor(account);
    const { data, error } = await client.rpc('open_conversation', { topic: topic.kind, target: topic.reference });
    if (error || !data) throw Error('Chat unavailable');
    await refreshInbox();
    const current = useAppStore.getState();
    if (current.user?.authId !== account) return;
    if (!inbox(current).some(t => t.id === data)) throw Error('Refresh failed');
    return data as string;
  }
  const owner = ownerKey(state.user);
  const previous = inbox(state);
  const { id, threads } = startThread(previous, topic, Date.now());
  if (threads !== previous) useAppStore.setState({ inboxes: { ...state.inboxes, [owner]: threads } });
  return id;
}
