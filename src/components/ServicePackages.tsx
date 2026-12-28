import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { Freelancer } from '@/types';
import { formatRupiah } from '@/utils/format';
import { getPackages, type ServicePackage } from '@/utils/servicePackages';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

interface Props {
  person: Freelancer;
  onOffer?: (pkg: ServicePackage) => void;
}

export function ServicePackages({ person, onOffer }: Props) {
  const [selectedId, setSelectedId] = useState<string>();
  const packages = getPackages(person);
  const selected = packages.find(item => item.id === selectedId) ?? packages[0];

  return (
    <View className="mt-2 gap-2">
      <Text className="text-lg font-black text-slate-900 dark:text-white">Paket layanan</Text>
      {packages.map(item => {
        const checked = item.id === selected.id;
        return (
          <Pressable key={item.id} accessibilityRole="radio" accessibilityState={{ checked }}
            onPress={() => setSelectedId(item.id)}
            className={`flex-row items-center gap-3 rounded-2xl border px-4 py-3 active:opacity-80 ${checked
              ? 'border-lime-600 bg-lime-50 dark:border-primary dark:bg-slate-900'
              : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
            <View className="flex-1">
              <Text className="text-base font-bold text-slate-900 dark:text-white">{item.title}</Text>
              <Text className="mt-1 font-semibold text-slate-700 dark:text-slate-300">
                {formatRupiah(item.price)} / {item.unit}
              </Text>
            </View>
            <View className={`h-5 w-5 items-center justify-center rounded-full border ${checked
              ? 'border-lime-600 bg-primary' : 'border-slate-400'}`}>
              {checked && <View className="h-2 w-2 rounded-full bg-slate-950" />}
            </View>
          </Pressable>
        );
      })}
      {selected ? (
        <Card className="gap-2">
          <View accessibilityLiveRegion="polite" className="gap-2">
            <Text className="font-bold text-lime-800 dark:text-primary">
              {selected.days} hari pengerjaan  ·  {selected.revisions} kali revisi
            </Text>
            <Text className="leading-5 text-slate-700 dark:text-slate-300">{selected.scope}</Text>
          </View>
          {onOffer && <Button title="Ajukan penawaran" onPress={() => onOffer(selected)} />}
        </Card>
      ) : (
        <Text className="text-slate-600 dark:text-slate-300">Belum ada paket layanan.</Text>
      )}
    </View>
  );
}
