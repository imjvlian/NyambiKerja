import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { JOBS } from '@/data/mock';
import { formatRupiah } from '@/utils/format';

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
  const [activeMap, setActiveMap] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(JOBS.map((j) => [j.id, true])),
  );
  const [reportStatuses, setReportStatuses] = useState<Record<string, ReportStatus>>(() =>
    Object.fromEntries(REPORTS.map((r) => [r.id, 'pending' as ReportStatus])),
  );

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
    </ScrollView>
  );
}
