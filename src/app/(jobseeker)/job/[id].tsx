import { useJobs } from '@/hooks/useEmployer';
import { ChatLink } from '@/components/ChatLink';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import BackButton from '@/components/BackButton';
import { Input } from '@/components/ui/Input';
import { ReportModal } from '@/components/ui/ReportModal';
import { StarRating } from '@/components/ui/StarRating';
import { JOB_TYPE_LABELS } from '@/data/options';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';
import { letterTemplate, updateLetter } from '@/utils/recruitment';

export default function JobDetailScreen() {
  const jobs = useJobs();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAppStore(s => s.user);
  const skills = useAppStore(s => s.skills);
  const [attach, setAttach] = useState(false);
  const [sending, setSending] = useState(false);
  const applyJob = useAppStore((s) => s.applyJob);
  const appliedJobIds = useAppStore((s) => s.appliedJobIds);
  const savedJobIds = useAppStore((s) => s.savedJobIds);
  const saveJob = useAppStore((s) => s.saveJob);
  const unsaveJob = useAppStore((s) => s.unsaveJob);
  const addReport = useAppStore((s) => s.addReport);
  const [reportVisible, setReportVisible] = useState(false);
  const [applyModalVisible, setApplyModalVisible] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [preview, setPreview] = useState(false);
  const updateProfile = useAppStore(s => s.updateProfile);
  const job = jobs.find((j) => j.id === id);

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
        title={applied ? 'Sudah Dilamar' : 'Lamar cepat'}
        disabled={applied}
        className="mt-8"
        onPress={() => {
          if (applied) return;
          setCoverLetter(user?.letterDrafts?.[job.id] ?? '');
          setPreview(false);
          setAttach(false);
          setApplyModalVisible(true);
        }}
      />
      <Pressable onPress={() => router.push('/(jobseeker)/applications')} className="mt-3 items-center py-2">
        <Text className="font-bold text-primary-700 dark:text-primary uppercase tracking-wider text-sm">Lihat Lamaran Saya</Text>
      </Pressable>
      <View className="my-2">
        <ChatLink label="Chat perusahaan" topic={{ kind: 'job', reference: job.id, name: job.company, title: job.title }} />
      </View>
      <Button title="Laporkan Lowongan" variant="outline" className="mt-1" onPress={() => setReportVisible(true)} />

      <Modal visible={applyModalVisible} transparent animationType="slide" onRequestClose={() => { if (!sending) setApplyModalVisible(false); }}>
        <KeyboardAvoidingView behavior="padding" className="flex-1 justify-end bg-black/60">
          <View className="max-h-[90%] rounded-t-3xl bg-white dark:bg-slate-900">
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-3 px-5 pb-10 pt-5">
              <Text className="text-xl font-black text-slate-900 dark:text-white">Lamar cepat</Text>
              <Text className="font-bold text-slate-900 dark:text-white">{job.title} · {job.company}</Text>
              <View className="gap-1 rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
                <Text className="font-bold text-slate-900 dark:text-white">{user?.name}</Text>
                <Text className="text-sm text-slate-600 dark:text-slate-300">{user?.email}</Text>
                {!!skills.length && <Text className="text-sm text-slate-600 dark:text-slate-300">{skills.join(' · ')}</Text>}
              </View>
              {user?.resume ? (
                <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: attach }} onPress={() => setAttach(!attach)}
                  className="min-h-[44px] flex-row items-center gap-2">
                  <Ionicons name={attach ? 'checkbox' : 'square-outline'} size={22} color="#65A30D" />
                  <Text className="flex-1 text-slate-800 dark:text-slate-100">Lampirkan salinan {user.resume.name}</Text>
                </Pressable>
              ) : <Text className="text-sm text-slate-600 dark:text-slate-300">Tanpa CV · Tambahkan CV melalui Profil jika diperlukan.</Text>}
              {preview ? (
                <Text className="rounded-xl bg-slate-100 p-3 text-sm leading-6 text-slate-800 dark:bg-slate-800 dark:text-white">{coverLetter.trim()}</Text>
              ) : (
                <Input label="Surat lamaran (opsional)" value={coverLetter} onChangeText={setCoverLetter}
                  placeholder="Ceritakan pengalaman yang relevan" multiline numberOfLines={4} />
              )}
              <View className="flex-row flex-wrap items-center justify-between gap-2">
                <Pressable accessibilityRole="button" className="min-h-[44px] justify-center" onPress={() => {
                  if (coverLetter.trim()) setPreview(!preview);
                  else setCoverLetter(letterTemplate(job, user?.name ?? '', skills));
                }}>
                  <Text className="font-bold text-lime-800 dark:text-primary">{!coverLetter.trim() ? 'Gunakan contoh' : preview ? 'Edit surat' : 'Pratinjau'}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" className="min-h-[44px] justify-center"
                  disabled={sending || (!coverLetter.trim() && !user?.letterDrafts?.[job.id])}
                  onPress={() => {
                    updateProfile({ letterDrafts: updateLetter(user?.letterDrafts, job.id, coverLetter) });
                    Alert.alert(coverLetter.trim() ? 'Draf tersimpan hingga Anda keluar akun.' : 'Draf dihapus.');
                  }}>
                  <Text className="font-bold text-slate-600 dark:text-slate-300">
                    {!coverLetter.trim() && user?.letterDrafts?.[job.id] ? 'Hapus draf' : 'Simpan draf'}
                  </Text>
                </Pressable>
              </View>
              <Text className="text-xs leading-5 text-slate-600 dark:text-slate-300">{user?.authId ? 'Perusahaan pemilik lowongan dapat melihat data di atas dan salinan CV yang Anda lampirkan. Mengganti CV di profil tidak mengubah salinan ini.' : 'Simulasi lokal. Data di atas dan lampiran tersimpan setelah keluar dan bisa dilihat akun pemberi kerja di perangkat ini.'}</Text>
              <View className="flex-row gap-3">
                <Button title="Batal" variant="outline" disabled={sending} onPress={() => setApplyModalVisible(false)} />
                <Button title={sending ? 'Memproses…' : 'Kirim lamaran'} disabled={sending} className="flex-1" onPress={async () => {
                  setSending(true);
                  try {
                    const error = await applyJob(job, coverLetter, attach);
                    if (error) return Alert.alert('Lamaran belum terkirim', error);
                    updateProfile({ letterDrafts: updateLetter(user?.letterDrafts, job.id, '') });
                    setApplyModalVisible(false);
                    setCoverLetter('');
                    router.push('/(jobseeker)/applications');
                  } catch {
                    Alert.alert('Gagal menyimpan lamaran');
                  } finally {
                    setSending(false);
                  }
                }} />
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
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
        onSubmit={async (reason, description) => {
          if (!await addReport({ targetKind: 'job', targetId: job.id, targetTitle: `${job.title} — ${job.company}`, reason, description })) {
            Alert.alert('Laporan belum dikirim', 'Periksa koneksi dan pastikan tidak ada laporan yang sama menunggu tinjauan.');
            return false;
          }
          Alert.alert('Laporan Terkirim', 'Terima kasih atas laporan Anda. Tim moderasi akan meninjau lowongan ini.');
          return true;
        }}
      />
    </ScrollView>
  );
}
