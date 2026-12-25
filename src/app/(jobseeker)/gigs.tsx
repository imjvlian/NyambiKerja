import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AdTaskCard } from '@/components/AdTaskCard';
import { GigCard } from '@/components/GigCard';
import { Card } from '@/components/ui/Card';
import { AD_TASKS, GIGS } from '@/data/mock';

export default function GigsScreen() {
  const router = useRouter();
  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Sampingan Cepat</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Tugas sederhana dengan imbalan per tugas. Kerjakan, kirim bukti, dan terima pembayaran.
      </Text>

      <View className="mt-5">
        {GIGS.map((gig) => (
          <GigCard key={gig.id} gig={gig} onPress={() => router.push({ pathname: '/(jobseeker)/gig/[id]', params: { id: gig.id } })} />
        ))}
      </View>

      <Text className="mb-1 mt-6 text-lg font-black text-slate-900 dark:text-white">Tugas Berhadiah</Text>
      <Text className="mb-3 text-sm text-slate-500 dark:text-slate-300">
        Selesaikan tugas berhadiah berikut untuk memperoleh poin tambahan.
      </Text>
      <View className="gap-3">
        {AD_TASKS.map((ad) => (
          <AdTaskCard key={ad.id} ad={ad} />
        ))}
      </View>

      <Card className="mt-5">
        <Text className="font-bold text-slate-900 dark:text-white">Cara kerjanya</Text>
        <Text className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-300">
          1. Pilih tugas, lalu baca langkah pengerjaannya.{'\n'}2. Kerjakan melalui aplikasi terkait (Instagram, Google Maps, dan lain-lain).{'\n'}3. Unggah bukti, lalu klaim imbalan setelah diverifikasi pemberi kerja.
        </Text>
      </Card>
    </ScrollView>
  );
}
