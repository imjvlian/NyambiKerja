import { useEffect, useState } from 'react';
import { useNotices } from '@/hooks/useNotices';
import { useAppStore } from '@/store/useAppStore';
import { createNoticeTracker, createQueueTracker, delivery } from '@/utils/noticeDelivery';
import { sendLocalNotification } from '@/utils/notifications';

export function AdminNoticeDelivery({ account }: { account: string }) {
  const [newReport] = useState(createQueueTracker);
  const [newWithdrawal] = useState(createQueueTracker);
  const reports = useAppStore(s => s.dashboard && !s.moderationFailed ? s.reports : undefined);
  const withdrawals = useAppStore(s => s.walletSync === 'ready' ? s.withdrawalRequests : undefined);
  useEffect(() => {
    if (account !== useAppStore.getState().user?.authId) return;
    if (reports && newReport(reports)) {
      void sendLocalNotification('Laporan baru', 'Periksa antrean moderasi.', { type: 'admin_report' });
    }
    if (withdrawals && newWithdrawal(withdrawals)) {
      void sendLocalNotification('Pengajuan penarikan', 'Ada pengajuan baru untuk ditinjau.', { type: 'admin_withdrawal' });
    }
  }, [account, reports, withdrawals, newReport, newWithdrawal]);
  return null;
}

// Mounted once per connected account. Seed each category on its first successful sync.
export function NoticeDelivery({ account }: { account: string }) {
  const { items } = useNotices();
  const [track] = useState(createNoticeTracker);
  const inbox = useAppStore(s => s.chatSync);
  const applications = useAppStore(s => s.recruitmentSync);
  const projects = useAppStore(s => s.projectSync);
  const tasks = useAppStore(s => s.taskSync);
  const wallet = useAppStore(s => s.walletSync);

  useEffect(() => {
    if (inbox !== 'ready' || useAppStore.getState().user?.authId !== account) return;
    const changes = track(items, {
      Chat: true, Lamaran: applications === 'ready', Proyek: projects === 'ready',
      Tugas: tasks === 'ready', Saldo: wallet === 'ready',
    });
    for (const category of changes) {
      const [type, title, body] = delivery[category];
      void sendLocalNotification(title, body, { type });
    }
  }, [account, items, track, inbox, applications, projects, tasks, wallet]);
  return null;
}
