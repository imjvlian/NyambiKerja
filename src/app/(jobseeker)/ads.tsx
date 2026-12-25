import { Alert, ScrollView, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AD_TASKS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';

export default function AdsScreen() {
  const watchedAdIds = useAppStore((s) => s.watchedAdIds);
  const watchAd = useAppStore((s) => s.watchAd);

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-900" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Task dari iklan</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Simulasi iklan berhadiah. Versi asli rewarded ads menyusul setelah development build.
      </Text>

      <View className="mt-5 gap-3">
        {AD_TASKS.map((ad) => {
          const done = watchedAdIds.includes(ad.id);
          return (
            <Card key={ad.id}>
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="text-base font-bold text-slate-900 dark:text-white">{ad.title}</Text>
                  <View className="mt-2">
                    <Badge label={ad.format} variant="neutral" />
                  </View>
                </View>
                <Text className="font-black text-green-600 dark:text-green-400">+{ad.points} poin</Text>
              </View>
              <Button
                title={done ? 'Sudah ditonton' : 'Mulai tonton'}
                disabled={done}
                className="mt-4"
                onPress={() => {
                  watchAd(ad.id, ad.points, ad.title);
                  Alert.alert('Berhasil', `${ad.points} poin masuk ke saldo (demo).`);
                }}
              />
            </Card>
          );
        })}
      </View>

      <Card className="mt-5">
        <Text className="font-bold text-slate-900 dark:text-white">Bagaimana cara kerja?</Text>
        <Text className="mt-2 text-sm leading-5 text-slate-500 dark:text-slate-300">
          Pilih iklan → tonton sampai selesai → poin otomatis masuk dompet. Di produksi, iklan asli dilayani rewarded ads dan poin hanya masuk setelah callback selesai dari jaringan iklan.
        </Text>
      </Card>
    </ScrollView>
  );
}
