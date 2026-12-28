import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAppStore } from '@/store/useAppStore';
import type { AdTask } from '@/types';

export function AdTaskCard({ ad }: { ad: AdTask }) {
  const watchedAdIds = useAppStore((s) => s.watchedAdIds);
  const watchAd = useAppStore((s) => s.watchAd);
  const [watching, setWatching] = useState(false);
  const [progress, setProgress] = useState(0);
  const done = watchedAdIds.includes(ad.id);

  useEffect(() => {
    if (!watching) return;
    let elapsed = 0;
    const timer = setInterval(() => {
      elapsed += 20;
      setProgress(elapsed);
      if (elapsed < 100) return;
      clearInterval(timer);
      void watchAd(ad.id, ad.points, ad.title).then(ok => {
        if (ok) Alert.alert('Berhasil', `Imbalan simulasi sebesar ${ad.points} poin tercatat.`);
        else Alert.alert('Imbalan belum terkonfirmasi', 'Periksa koneksi dan riwayat saldo.');
        setWatching(false);
        setProgress(0);
      });
    }, 600);
    return () => clearInterval(timer);
  }, [watching, watchAd, ad.id, ad.points, ad.title]);

  return (
    <Card>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-base font-bold text-slate-900 dark:text-white">{ad.title}</Text>
          <View className="mt-2 flex-row gap-2">
            <Badge label={ad.format} variant="neutral" />
            <Badge label="Iklan" variant="accent" />
          </View>
        </View>
        <View className="items-end">
          <Text className="font-black text-green-600 dark:text-green-400">~{ad.points} poin</Text>
          <Text className="text-[10px] text-slate-400">estimasi, dinamis</Text>
        </View>
      </View>

      {watching ? (
        <View className="mt-4">
          <View className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <View className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
          </View>
          <Text className="mt-2 text-sm text-slate-500 dark:text-slate-300">Iklan sedang diputar... {progress}%</Text>
        </View>
      ) : null}

      <Button
        title={done ? 'Sudah Ditonton' : watching ? 'Sedang Diputar...' : 'Tonton Iklan'}
        disabled={done || watching}
        className="mt-4"
        onPress={() => {
          setProgress(0);
          setWatching(true);
        }}
      />
    </Card>
  );
}
