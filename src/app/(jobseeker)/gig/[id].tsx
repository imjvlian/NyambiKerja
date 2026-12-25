import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { GIGS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

export default function GigDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const claimGig = useAppStore((s) => s.claimGig);
  const claimedGigIds = useAppStore((s) => s.claimedGigIds);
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

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-900" contentContainerClassName="px-5 pb-10 pt-6">
      <Pressable onPress={() => router.back()}>
        <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
      </Pressable>

      <Text className="mt-4 text-2xl font-black text-slate-900 dark:text-white">{gig.title}</Text>
      <Text className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-300">{gig.description}</Text>

      <View className="mt-5 flex-row gap-3">
        <Card className="flex-1 items-center">
          <Text className="text-xs uppercase text-slate-400">Reward</Text>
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
          Alert.alert('Bukti dipilih (demo)', 'screenshot-tugas.png siap dikirim. Di tahap backend, file beneran di-upload ke Supabase Storage.', [
            { text: 'OK', onPress: () => setUploaded(true) },
          ])
        }
        className="mt-3 items-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 dark:border-slate-600 dark:bg-slate-800">
        <Text className="font-bold text-slate-900 dark:text-white">{uploaded ? 'Bukti terpilih: screenshot-tugas.png' : 'Ketuk untuk upload bukti'}</Text>
        <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Yang dibutuhkan: {gig.proofRequired}</Text>
      </Pressable>

      <Button
        title={claimed ? 'Sudah diklaim' : uploaded ? 'Kirim bukti & klaim reward' : 'Upload bukti dulu'}
        disabled={claimed || !uploaded}
        className="mt-6"
        onPress={() => {
          claimGig(gig.id, gig.reward, gig.title);
          Alert.alert('Bukti terkirim (demo)', `${formatRupiah(gig.reward)} masuk saldo demo. Di versi Supabase, pemberi kerja memverifikasi bukti dulu sebelum saldo cair.`);
        }}
      />
    </ScrollView>
  );
}
