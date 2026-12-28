import { syncReads } from '@/lib/conversations';
import { ownsJob } from '@/utils/catalog';
import { useMemo } from 'react';
import { EMPLOYER_NOTIFICATIONS, NOTIFICATIONS } from '@/data/mock';
import { useChats } from '@/hooks/useChats';
import { useJobAlertItems } from '@/hooks/useJobAlerts';
import { useAppStore } from '@/store/useAppStore';
import { buildNotices, readTargets, type Notice } from '@/utils/notices';
import { ownerKey, statusLabels } from '@/utils/projects';
import { stageLabels } from '@/utils/recruitment';

export function useNotices() {
  const { threads, employer, markRead: readChat } = useChats();
  const alerts = useJobAlertItems();
  const user = useAppStore(s => s.user);
  const transactions = useAppStore(s => s.transactions);
  const projects = useAppStore(s => s.projects);
  const records = useAppStore(s => s.submissions);
  const catalog = useAppStore(s => s.catalog);
  const owner = useAppStore(s => s.walletOwner);
  const submissions = useMemo(() => employer ? records.filter(item => ownsJob(catalog, owner, item.jobId)) : records,
    [employer, records, catalog, owner]);
  const applicantKey = useAppStore(s => s.applicantKey);
  const readIds = useAppStore(s => s.readNotificationIds);
  const markNotificationsRead = useAppStore(s => s.markNotificationsRead);
  const account = user && user.role !== 'admin' ? ownerKey(user) : '';
  const items = useMemo(() => buildNotices({
    account, employer, applicantKey, transactions, projects, submissions, alerts, threads, readIds,
    examples: user?.authId ? [] : employer ? EMPLOYER_NOTIFICATIONS : NOTIFICATIONS,
    projectLabels: statusLabels, stageLabels,
  }), [user?.authId, account, employer, applicantKey, transactions, projects, submissions, alerts, threads, readIds]);

  function markRead(selected: Notice[]) {
    const { ids, threads: chats } = readTargets(selected);
    if (ids.length && user?.authId) void syncReads(user.authId, ids);
    else if (ids.length) markNotificationsRead(ids);
    chats.forEach(id => readChat(id));
  }

  return { items, unreadCount: items.filter(item => item.unread).length, markRead };
}
