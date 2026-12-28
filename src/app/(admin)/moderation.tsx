import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { JOBS } from '@/data/mock';
import { formatRupiah } from '@/utils/format';
import { moderate, refreshModeration, useAppStore } from '@/store/useAppStore';
import type { ReportStatus as ContentReportStatus } from '@/types';

type ReportStatus = 'pending' | 'suspended' | 'dismissed';

const REPORTS = [
  { id: 'r1', reportedUser: 'Akun terindikasi spam', reason: 'Mengunggah lowongan duplikat berulang', context: 'Lowongan Graphic Designer' },
  { id: 'r2', reportedUser: 'Pencari kerja — Laporan pemberi kerja', reason: 'Bukti tugas tidak sesuai', context: 'Review Google Maps' },
  { id: 'r3', reportedUser: 'Akun terindikasi penipuan', reason: 'Meminta pembayaran di luar aplikasi', context: 'Staff Admin Online Shop' },
];

const REPORT_LABELS: Record<ReportStatus, string> = {
  pending: 'Menunggu',
  suspended: 'Ditangguhkan',
  dismissed: 'Diabaikan',
};

const REPORT_VARIANTS: Record<ReportStatus, 'warning' | 'error' | 'neutral'> = {
  pending: 'warning',
  suspended: 'error',
  dismissed: 'neutral',
};

export default function ModerationScreen() {
  const account = useAppStore(s => s.user?.authId);
  return account ? <ModerationQueue /> : <DemoModeration />;
}

function ModerationQueue() {
  const [tab, setTab] = useState(0);
  const dashboard = useAppStore(s => s.dashboard);
  const failed = useAppStore(s => s.moderationFailed);
  const reports = useAppStore(s => s.reports);
  const pending = reports.filter(item => item.status === 'pending');
  const items = dashboard?.items.filter(item => item.blocked === (tab === 2)) ?? [];
  function confirm(kind: string, id: string, block: boolean, report?: string) {
    const label = block ? 'Blokir konten' : report ? 'Abaikan laporan' : 'Buka blokir';
    Alert.alert(label + '?', block ? 'Konten akan disembunyikan. Pemilik tidak dapat mengaktifkannya selama diblokir.' :
      report ? 'Laporan akan ditutup.' : 'Pemilik dapat mengaktifkan kembali konten secara manual.', [
      { text: 'Batal' }, { text: label, onPress: async () => {
        if (!await moderate(kind,id,block,report)) Alert.alert('Keputusan belum tersimpan', 'Periksa akses dan status terbaru.');
      } },
    ]);
  }
  const body = 'text-sm leading-5 text-slate-600 dark:text-slate-300';
  const heading = 'text-base font-bold text-slate-900 dark:text-white';
  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-3 px-5 pb-10 pt-6">
      <View className="flex-row items-center justify-between">
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Moderasi</Text>
        <Pressable accessibilityRole="button" className="min-h-11 justify-center" onPress={() => void refreshModeration()}>
          <Text className="font-bold text-lime-800 dark:text-primary">Muat ulang</Text>
        </Pressable>
      </View>
      <View className="flex-row gap-1 rounded-2xl bg-slate-200 p-1 dark:bg-slate-900">
        {['Laporan (' + pending.length + ')', 'Konten', 'Diblokir'].map((label,i) =>
          <Pressable key={label} accessibilityRole="tab" accessibilityState={{ selected: tab === i }} onPress={() => setTab(i)}
            className={'min-h-11 flex-1 items-center justify-center rounded-xl ' + (tab === i ? 'bg-primary' : '')}>
            <Text className={'text-sm font-bold ' + (tab === i ? 'text-slate-950' : 'text-slate-700 dark:text-slate-300')}>{label}</Text>
          </Pressable>)}
      </View>
      {failed ? <Text className={body}>Data belum diperbarui. Periksa koneksi dan akses admin.</Text> :
        !dashboard ? <Text className={body}>Memuat data…</Text> :
        !(tab ? items : pending).length && <Text className={body}>Tidak ada item dalam daftar ini.</Text>}
      {tab === 0 ? pending.map(item => <Card key={item.id} className="gap-2">
        <Text className={heading}>{item.targetTitle}</Text>
        <Text className={body}>{item.date} · {item.reason}</Text>
        {!!item.description && <Text className={body}>{item.description}</Text>}
        <View className="flex-row gap-2">
          <Button title="Blokir" className="flex-1" variant="danger" onPress={() => confirm(item.targetKind,item.targetId,true,item.id)} />
          <Button title="Abaikan" className="flex-1" variant="outline" onPress={() => confirm(item.targetKind,item.targetId,false,item.id)} />
        </View>
      </Card>) : items.map(item => <Card key={item.id} className="gap-2">
        <Text className={heading}>{item.title}</Text>
        <Text className={body}>{item.kind === 'job' ? 'Lowongan' : 'Tugas'} · {item.company} · {item.active ? 'Aktif' : 'Nonaktif'}</Text>
        <Button title={item.blocked ? 'Buka blokir' : 'Blokir'} variant="outline" onPress={() => confirm(item.kind,item.id,!item.blocked)} />
      </Card>)}
    </ScrollView>
  );
}

function DemoModeration() {
  const [activeMap, setActiveMap] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(JOBS.map((j) => [j.id, true])),
  );
  const [reportStatuses, setReportStatuses] = useState<Record<string, ReportStatus>>(() =>
    Object.fromEntries(REPORTS.map((r) => [r.id, 'pending' as ReportStatus])),
  );

  const reports = useAppStore((s) => s.reports);
  const updateReportStatus = useAppStore((s) => s.updateReportStatus);
  const contentLabels: Record<ContentReportStatus, string> = { pending: 'Menunggu', removed: 'Dihapus', dismissed: 'Diabaikan' };
  const contentVariants: Record<ContentReportStatus, 'warning' | 'error' | 'neutral'> = { pending: 'warning', removed: 'error', dismissed: 'neutral' };

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Moderasi Konten</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Kendalikan lowongan yang tampil di pencarian dan tangani laporan pengguna.
      </Text>

      <Text className="mb-3 mt-6 text-lg font-black text-slate-900 dark:text-white">Lowongan di Platform</Text>
      <View className="gap-3">
        {JOBS.map((job) => {
          const active = activeMap[job.id];
          return (
            <Card key={job.id}>
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{job.title}</Text>
                  <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                    {job.company} · {formatRupiah(job.salary)}/{job.salaryType}
                  </Text>
                </View>
                <Badge label={active ? 'Aktif' : 'Dinonaktifkan'} variant={active ? 'success' : 'error'} />
              </View>
              <Button
                title={active ? 'Nonaktifkan Lowongan' : 'Aktifkan Kembali'}
                variant={active ? 'danger' : 'outline'}
                className="mt-3"
                onPress={() => setActiveMap((m) => ({ ...m, [job.id]: !m[job.id] }))}
              />
            </Card>
          );
        })}
      </View>

      <Text className="mb-3 mt-7 text-lg font-black text-slate-900 dark:text-white">Laporan Pengguna</Text>
      <View className="gap-3">
        {REPORTS.map((r) => {
          const status = reportStatuses[r.id];
          return (
            <Card key={r.id}>
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{r.reportedUser}</Text>
                  <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">{r.reason}</Text>
                  <Text className="mt-1 text-xs text-slate-400">Konteks: {r.context}</Text>
                </View>
                <Badge label={REPORT_LABELS[status]} variant={REPORT_VARIANTS[status]} />
              </View>
              {status === 'pending' ? (
                <View className="mt-3 flex-row gap-3">
                  <Button title="Tangguhkan Akun" variant="danger" className="flex-1" onPress={() => setReportStatuses((s) => ({ ...s, [r.id]: 'suspended' }))} />
                  <Button title="Abaikan" variant="outline" className="flex-1" onPress={() => setReportStatuses((s) => ({ ...s, [r.id]: 'dismissed' }))} />
                </View>
              ) : null}
            </Card>
          );
        })}
      </View>

      <Text className="mb-3 mt-7 text-lg font-black text-slate-900 dark:text-white">Laporan Lowongan & Tugas</Text>
      {reports.length === 0 ? (
        <Card>
          <Text className="text-sm text-slate-500 dark:text-slate-300">Belum ada laporan konten masuk.</Text>
        </Card>
      ) : (
        <View className="gap-3">
          {reports.map((r) => (
            <Card key={r.id}>
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{r.targetTitle}</Text>
                  <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                    {r.reason}
                    {r.description ? ` — ${r.description}` : ''}
                  </Text>
                  <Text className="mt-1 text-xs text-slate-400">
                    {r.targetKind === 'job' ? 'Lowongan' : 'Tugas sampingan'} · {r.date}
                  </Text>
                </View>
                <Badge label={contentLabels[r.status]} variant={contentVariants[r.status]} />
              </View>
              {r.status === 'pending' ? (
                <View className="mt-3 flex-row gap-3">
                  <Button title="Hapus Konten" variant="danger" className="flex-1" onPress={() => updateReportStatus(r.id, 'removed')} />
                  <Button title="Abaikan" variant="outline" className="flex-1" onPress={() => updateReportStatus(r.id, 'dismissed')} />
                </View>
              ) : null}
            </Card>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
