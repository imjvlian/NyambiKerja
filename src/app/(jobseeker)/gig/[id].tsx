import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { RatingModal } from '@/components/ui/RatingModal';
import { ReportModal } from '@/components/ui/ReportModal';
import { StarRating } from '@/components/ui/StarRating';
import { GIGS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

export default function GigDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const claimGig = useAppStore((s) => s.claimGig);
  const claimedGigIds = useAppStore((s) => s.claimedGigIds);
  const ratings = useAppStore((s) => s.ratings);
  const addRating = useAppStore((s) => s.addRating);
  const addReport = useAppStore((s) => s.addReport);
  const [ratingVisible, setRatingVisible] = useState(false);
  const [reportVisible, setReportVisible] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const gig = GIGS.find((g) => g.id === id);

  if (!gig) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6 dark:bg-slate-900">
        <Text className="text-base text-slate-500">Task tidak ditemukan.</Text>
        <Button title="Kembali" onPress={() => router.back()} className="mt-4" />
      </View>
    );
  }

  const claimed = claimedGigIds.includes(gig.id);
  const myEmployerRating = ratings.find((r) => r.targetKind === 'employer' && r.targetKey === `gig:${gig.id}`);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Pressable onPress={() => router.back()}>
        <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
      </Pressable>

      <Text className="mt-4 text-2xl font-black text-slate-900 dark:text-white">{gig.title}</Text>
      <Text className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-300">{gig.description}</Text>

      {gig.employerName ? (
        <View className="mt-3 flex-row flex-wrap items-center gap-2">
          <Text className="text-sm font-semibold text-slate-700 dark:text-slate-200">Pemberi Tugas: {gig.employerName}</Text>
          {gig.employerRating ? <StarRating value={gig.employerRating} size={15} showValue /> : null}
          <Text className="text-xs text-slate-400">({gig.employerRatingCount ?? 0} ulasan)</Text>
        </View>
      ) : null}

      <View className="mt-5 flex-row gap-3">
        <Card className="flex-1 items-center">
          <Text className="text-xs uppercase text-slate-400">Imbalan</Text>
          <Text className="mt-1 text-lg font-black text-slate-900 dark:text-primary">{formatRupiah(gig.reward)}</Text>
        </Card>
        <Card className="flex-1 items-center">
          <Text className="text-xs uppercase text-slate-400">Sisa kuota</Text>
          <Text className="mt-1 text-lg font-black text-slate-900 dark:text-white">{gig.remainingQuota}/{gig.quota}</Text>
        </Card>
      </View>

      <Card className="mt-3">
        <Text className="font-bold text-slate-900 dark:text-white">Langkah pengerjaan</Text>
        {gig.steps.map((step, i) => (
          <Text key={step} className="mt-2 text-sm text-slate-600 dark:text-slate-300">{i + 1}. {step}</Text>
        ))}
      </Card>

      <Pressable
        onPress={() =>
          Alert.alert('Bukti Terpilih', 'tangkapan-layar-tugas.png siap dikirim dan akan diverifikasi oleh pemberi kerja.', [
            { text: 'OK', onPress: () => setUploaded(true) },
          ])
        }
        className="mt-3 items-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 dark:border-slate-600 dark:bg-slate-800">
        <Text className="font-bold text-slate-900 dark:text-white">{uploaded ? 'Bukti terpilih: tangkapan-layar-tugas.png' : 'Ketuk untuk mengunggah bukti'}</Text>
        <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Yang dibutuhkan: {gig.proofRequired}</Text>
      </Pressable>

      <Button
        title={claimed ? 'Sudah Diklaim' : uploaded ? 'Kirim Bukti & Klaim Imbalan' : 'Unggah Bukti Terlebih Dahulu'}
        disabled={claimed || !uploaded}
        className="mt-6"
        onPress={() => {
          claimGig(gig.id, gig.reward, gig.title);
          Alert.alert('Bukti Terkirim', `${formatRupiah(gig.reward)} akan masuk ke saldo setelah bukti diverifikasi oleh pemberi kerja.`);
        }}
      />

      {claimed && gig.employerName ? (
        myEmployerRating ? (
          <Text className="mt-4 text-center text-sm font-semibold text-green-600 dark:text-green-400">
            Anda menilai pemberi tugas {myEmployerRating.stars}/5
          </Text>
        ) : (
          <Button title="Beri Rating Pemberi Tugas" variant="outline" className="mt-3" onPress={() => setRatingVisible(true)} />
        )
      ) : null}

      <Button title="Laporkan Tugas" variant="outline" className="mt-3" onPress={() => setReportVisible(true)} />

      <RatingModal
        visible={ratingVisible}
        title="Beri Rating Pemberi Tugas"
        subtitle={gig.employerName ? `Bagaimana pengalaman Anda dengan ${gig.employerName}?` : 'Bagaimana pengalaman Anda?'}
        onClose={() => setRatingVisible(false)}
        onSubmit={(stars, comment) => {
          addRating({ targetKind: 'employer', targetKey: `gig:${gig.id}`, stars, comment });
          Alert.alert('Rating Terkirim', 'Terima kasih atas penilaian Anda.');
        }}
      />
      <ReportModal
        visible={reportVisible}
        targetTitle={`tugas "${gig.title}"`}
        onClose={() => setReportVisible(false)}
        onSubmit={(reason, description) => {
          addReport({ targetKind: 'gig', targetId: gig.id, targetTitle: gig.title, reason, description });
          Alert.alert('Laporan Terkirim', 'Terima kasih atas laporan Anda. Tim moderasi akan meninjau tugas ini.');
        }}
      />
    </ScrollView>
  );
}
