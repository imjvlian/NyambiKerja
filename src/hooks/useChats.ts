import { sendLocalNotification } from '@/utils/notifications';
import { useCallback, useEffect } from 'react';
import { CONVERSATIONS, EMPLOYER_CONVERSATIONS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { initialThreads, startThread, type Topic, updateInbox, type ChatAction, type Thread } from '@/utils/chats';
import { ownerKey } from '@/utils/projects';

const examples = {
  employer: initialThreads(EMPLOYER_CONVERSATIONS),
  job_seeker: initialThreads(CONVERSATIONS),
  admin: [] as Thread[],
};

function inbox(state: ReturnType<typeof useAppStore.getState>) {
  return state.user ? state.inboxes[ownerKey(state.user)] ?? examples[state.user.role] : examples.admin;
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
  const markRead = useCallback((id: string) => dispatch(owner, id, { type: 'read' }), [owner]);
  const setDraft = useCallback((id: string, text: string) => dispatch(owner, id, { type: 'draft', text }), [owner]);
  const send = useCallback((id: string) => dispatch(owner, id, { type: 'send' }), [owner]);
  return { threads, employer: user?.role === 'employer', markRead, setDraft, send };
}

// A single timer survives navigation. Pending replies are restored from storage on relaunch.
export function useChatReplies() {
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

export function openThread(topic: Topic) {
  const state = useAppStore.getState();
  if (!state.user || state.user.role === 'admin') return;
  const owner = ownerKey(state.user);
  const previous = inbox(state);
  const { id, threads } = startThread(previous, topic, Date.now());
  if (threads !== previous) useAppStore.setState({ inboxes: { ...state.inboxes, [owner]: threads } });
  return id;
}
