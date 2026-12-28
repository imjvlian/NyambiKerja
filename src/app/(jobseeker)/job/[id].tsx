import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import BackButton from '@/components/BackButton';
import { Input } from '@/components/ui/Input';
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
  const savedJobIds = useAppStore((s) => s.savedJobIds);
  const saveJob = useAppStore((s) => s.saveJob);
  const unsaveJob = useAppStore((s) => s.unsaveJob);
  const addReport = useAppStore((s) => s.addReport);
  const [reportVisible, setReportVisible] = useState(false);
  const [applyModalVisible, setApplyModalVisible] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const job = JOBS.find((j) => j.id === id);

  if (!job) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6 dark:bg-slate-950">
        <Ionicons name="alert-circle-outline" size={56} color="#94A3B8" />
        <Text className="mt-4 text-base text-slate-500 text-center">Lowongan tidak ditemukan.</Text>
        <BackButton className="mt-6" />
      </View>
    );
  }

  const applied = appliedJobIds.includes(job.id);
  const isSaved = savedJobIds.includes(job.id);

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      <View className="mt-4 flex-row items-start justify-between">
        <BackButton className="p-2" />
        <Pressable
          onPress={() => {
            if (isSaved) unsaveJob(job.id);
            else saveJob(job.id);
          }}
          className="p-2">
          <Ionicons
            name={isSaved ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={isSaved ? '#D4FF00' : '#94A3B8'}
          />
        </Pressable>
      </View>

      {/* Company Header */}
      <Card className="mt-4 p-6 shadow-sm">
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-primary/100">
            <Ionicons name="business-outline" size={24} color="#0F172A" />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-slate-900 dark:text-white text-lg">{job.company}</Text>
            {job.companyRating ? (
              <View className="mt-1 flex-row items-center gap-1">
                <StarRating value={job.companyRating} size={14} showValue />
                <Text className="text-xs text-slate-500 dark:text-slate-400">({job.companyRatingCount ?? 0} ulasan)</Text>
              </View>
            ) : null}
          </View>
        </View>
      </Card>

      <View className="mt-4 flex-row gap-2">
        <Badge label={JOB_TYPE_LABELS[job.jobType] ?? job.jobType} variant="accent" />
        <Badge label={job.category} variant="neutral" />
        <Badge label={job.workMode} variant="neutral" />
      </View>

      <Text className="mt-3 text-xs font-black text-slate-400 uppercase tracking-wider">{job.location}</Text>
      <Text className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{job.title}</Text>
      <Text className="mt-3 text-base text-slate-500 dark:text-slate-400">
        {formatRupiah(job.salary)}/{job.salaryType}
      </Text>

      <Button
        title={applied ? 'Sudah Dilamar' : 'Masukkan Lamaran'}
        disabled={applied}
        className="mt-8"
        onPress={() => {
          if (applied) return;
          setCoverLetter('');
          setApplyModalVisible(true);
        }}
      />
      <Pressable onPress={() => router.push('/(jobseeker)/applications')} className="mt-3 items-center py-2">
        <Text className="font-bold text-primary-700 dark:text-primary uppercase tracking-wider text-sm">Lihat Lamaran Saya</Text>
      </Pressable>
      <Button title="Laporkan Lowongan" variant="outline" className="mt-1" onPress={() => setReportVisible(true)} />

      <Modal visible={applyModalVisible} transparent animationType="slide" onRequestClose={() => setApplyModalVisible(false)}>
        <Pressable onPress={() => setApplyModalVisible(false)} className="flex-1 justify-end bg-black/50">
          <Pressable onPress={() => {}} className="rounded-t-3xl bg-white px-5 pb-8 pt-5 dark:bg-slate-950 shadow-2xl">
            <View className="items-center">
              <View className="h-1.5 w-12 rounded-full bg-slate-200 dark:bg-slate-800" />
            </View>
            <Text className="mt-4 text-xl font-black text-slate-900 dark:text-white">Masukkan Lamaran</Text>
            <Text className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400 text-center px-4">
              Kirim surat pengantar Anda kepada {job.company} untuk lowongan {job.title}. Pemberi kerja akan meninjau lamaran Anda.
            </Text>

            <View className="mt-5">
              <Input
                label="Surat Pengantar"
                value={coverLetter}
                onChangeText={setCoverLetter}
                placeholder="Ceritakan singkat mengapa Anda cocok untuk lowongan ini..."
                multiline
                numberOfLines={4}
              />
            </View>

            <View className="mt-6 flex-row gap-3">
              <Button title="Batal" variant="outline" className="flex-1" onPress={() => setApplyModalVisible(false)} />
              <Button
                title="Kirim Lamaran"
                className="flex-1"
                onPress={() => {
                  if (!job) return;
                  applyJob(job.id);
                  setApplyModalVisible(false);
                  setCoverLetter('');
                  Alert.alert(
                    'Lamaran Terkirim',
                    'Lamaran Anda telah diterima dan dapat ditinjau oleh pemberi kerja.',
                    [{ text: 'OK', onPress: () => router.push('/(jobseeker)/applications') }],
                  );
                }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Card className="mt-8 p-6 shadow-sm">
        <View className="flex-row items-center gap-2 mb-4">
          <Ionicons name="document-text-outline" size={20} color="#D4FF00" />
          <Text className="font-bold text-slate-900 dark:text-white text-lg">Deskripsi Pekerjaan</Text>
        </View>
        <Text className="text-sm leading-7 text-slate-600 dark:text-slate-400">{job.description}</Text>
      </Card>

      <Card className="mt-4 p-6 shadow-sm">
        <View className="flex-row items-center gap-2 mb-4">
          <Ionicons name="list-outline" size={20} color="#D4FF00" />
          <Text className="font-bold text-slate-900 dark:text-white text-lg">Syarat & Kualifikasi</Text>
        </View>
        <Text className="text-slate-700 dark:text-slate-200">
          {job.minimumEducation === 'Tanpa syarat' ? 'Tanpa syarat pendidikan' : `Pendidikan minimal ${job.minimumEducation}`}
        </Text>
        <Text className="mt-2 text-slate-700 dark:text-slate-200">
          {job.experience === 'Tanpa pengalaman' ? 'Terbuka tanpa pengalaman kerja' : `Pengalaman kerja ${job.experience}`}
        </Text>
        {job.requirements.map((r, i) => (
          <View key={i} className="flex-row items-start gap-3 mt-3">
            <View className="h-2.5 w-2.5 rounded-full bg-primary mt-1 flex-shrink-0" />
            <Text className="text-sm text-slate-600 dark:text-slate-400">{r}</Text>
          </View>
        ))}
      </Card>

      <Card className="mt-4 p-6 shadow-sm">
        <View className="flex-row items-center gap-2 mb-4">
          <Ionicons name="gift-outline" size={20} color="#D4FF00" />
          <Text className="font-bold text-slate-900 dark:text-white text-lg">Fasilitas</Text>
        </View>
        <View className="flex-row flex-wrap gap-2">
          {job.benefits.map((b, i) => (
            <Badge key={i} label={b} variant="neutral" />
          ))}
        </View>
        <Text className="mt-5 text-sm text-slate-400">Deadline: {job.deadline}</Text>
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
