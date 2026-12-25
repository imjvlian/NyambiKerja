import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ReportModal } from '@/components/ui/ReportModal';
import { StarRating } from '@/components/ui/StarRating';
import { JOB_TYPE_LABELS, JOBS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

export default function JobDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const applyJob = useAppStore((s) => s.applyJob);
  const appliedJobIds = useAppStore((s) => s.appliedJobIds);
  const addReport = useAppStore((s) => s.addReport);
  const [reportVisible, setReportVisible] = useState(false);
  const job = JOBS.find((j) => j.id === id);

  if (!job) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6 dark:bg-slate-900">
        <Text className="text-base text-slate-500">Lowongan tidak ditemukan.</Text>
        <Button title="Kembali" onPress={() => router.back()} className="mt-4" />
      </View>
    );
  }

  const applied = appliedJobIds.includes(job.id);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Pressable onPress={() => router.back()}>
        <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
      </Pressable>

      <View className="mt-4 flex-row gap-2">
        <Badge label={JOB_TYPE_LABELS[job.jobType] ?? job.jobType} variant="accent" />
        <Badge label={job.category} variant="neutral" />
      </View>
      <Text className="mt-3 text-xs font-semibold uppercase text-slate-400">{job.company}</Text>
      {job.companyRating ? (
        <View className="mt-1.5 flex-row flex-wrap items-center gap-2">
          <StarRating value={job.companyRating} size={15} showValue />
          <Text className="text-xs text-slate-400">({job.companyRatingCount ?? 0} ulasan)</Text>
        </View>
      ) : null}
      <Text className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{job.title}</Text>
      <Text className="mt-3 text-base text-slate-500 dark:text-slate-300">
        {job.location} · {formatRupiah(job.salary)}/{job.salaryType}
      </Text>

      <Button
        title={applied ? 'Sudah dilamar' : 'Masukkan lamaran'}
        disabled={applied}
        className="mt-6"
        onPress={() => {
          applyJob(job.id);
          Alert.alert('Lamaran terkirim', 'Lamaran Anda telah diterima dan dapat ditinjau oleh pemberi kerja.');
        }}
      />
      <Pressable onPress={() => router.push('/(jobseeker)/applications')} className="mt-3 items-center py-2">
        <Text className="font-bold text-primary-700 dark:text-primary">Lihat lamaran saya</Text>
      </Pressable>
      <Button title="Laporkan Lowongan" variant="outline" className="mt-1" onPress={() => setReportVisible(true)} />

      <Card className="mt-4">
        <Text className="font-bold text-slate-900 dark:text-white">Deskripsi pekerjaan</Text>
        <Text className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{job.description}</Text>
      </Card>

      <Card className="mt-3">
        <Text className="font-bold text-slate-900 dark:text-white">Syarat & kualifikasi</Text>
        {job.requirements.map((r) => (
          <Text key={r} className="mt-2 text-sm text-slate-600 dark:text-slate-300">• {r}</Text>
        ))}
      </Card>

      <Card className="mt-3">
        <Text className="font-bold text-slate-900 dark:text-white">Fasilitas</Text>
        {job.benefits.map((b) => (
          <Text key={b} className="mt-2 text-sm text-slate-600 dark:text-slate-300">• {b}</Text>
        ))}
        <Text className="mt-4 text-sm text-slate-400">Deadline: {job.deadline}</Text>
      </Card>

      <ReportModal
        visible={reportVisible}
        targetTitle={`lowongan "${job.title}" di ${job.company}`}
        onClose={() => setReportVisible(false)}
        onSubmit={(reason, description) => {
          addReport({ targetKind: 'job', targetId: job.id, targetTitle: `${job.title} — ${job.company}`, reason, description });
          Alert.alert('Laporan Terkirim', 'Terima kasih atas laporan Anda. Tim moderasi akan meninjau lowongan ini.');
        }}
      />
    </ScrollView>
  );
}
