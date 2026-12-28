import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { AppUser } from '@/types';
import { profileHistory } from '@/utils/profileHistory';

type Field = 'experience' | 'education';
const labels = { experience: 'Pekerjaan', education: 'Pendidikan' };

export function ProfileHistory({ user, onEdit }: {
  user: AppUser | null;
  onEdit: (field: Field) => void;
}) {
  const [field, setField] = useState<Field>(
    !user?.experience?.length && user?.education?.length ? 'education' : 'experience');
  const [expanded, setExpanded] = useState(false);
  const entries = profileHistory(user, field);
  const rows = expanded ? entries : entries.slice(0, 2);
  const firstJob = field === 'experience' && user?.noExperience;
  const action = entries.length || firstJob ? 'Kelola' : '+ Tambah';

  return (
    <View className="mt-4">
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-bold text-slate-900 dark:text-white">Riwayat</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={action + ' riwayat ' + labels[field]}
          onPress={() => onEdit(field)} className="min-h-[44px] justify-center px-1">
          <Text className="font-bold text-lime-800 dark:text-primary">{action}</Text>
        </Pressable>
      </View>
      <View className="rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
        <View className="flex-row rounded-xl bg-slate-100 p-1 dark:bg-slate-950">
          {(['experience', 'education'] as const).map(key => (
            <Pressable key={key} accessibilityRole="tab" accessibilityState={{ selected: field === key }}
              onPress={() => { setField(key); setExpanded(false); }}
              className={`min-h-[44px] flex-1 items-center justify-center rounded-lg ${field === key ? 'bg-primary' : ''}`}>
              <Text className={`font-bold ${field === key ? 'text-slate-950' : 'text-slate-600 dark:text-slate-300'}`}>
                {labels[key]} ({user?.[key]?.length ?? 0})
              </Text>
            </Pressable>
          ))}
        </View>
        {!rows.length && (
          <Text className="px-2 pb-2 pt-4 text-sm text-slate-600 dark:text-slate-300">
            {firstJob ? 'Belum pernah bekerja' : field === 'experience'
              ? 'Belum ada pengalaman kerja yang dicatat.' : 'Belum ada pendidikan yang dicatat.'}
          </Text>
        )}
        {rows.map((row, index) => (
          <View key={index} className="flex-row gap-3 px-2">
            <View className="items-center">
              <View className={`h-5 w-0.5 ${index ? 'bg-slate-200 dark:bg-slate-700' : ''}`} />
              <View className={`h-2.5 w-2.5 rounded-full ${index ? 'bg-slate-400' : 'bg-lime-700 dark:bg-primary'}`} />
              {index < rows.length - 1 && <View className="w-0.5 flex-1 bg-slate-200 dark:bg-slate-700" />}
            </View>
            <View className="flex-1 pb-2 pt-3">
              <Text className="text-base font-bold text-slate-900 dark:text-white">{row.title}</Text>
              {!!row.detail && <Text className="text-sm text-slate-600 dark:text-slate-300">{row.detail}</Text>}
              {!!row.period && <Text className="mt-1 text-xs font-semibold text-lime-800 dark:text-primary">{row.period}</Text>}
            </View>
          </View>
        ))}
        {entries.length > 2 && (
          <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)}
            className="min-h-[44px] items-center justify-center">
            <Text className="font-bold text-lime-800 dark:text-primary">{expanded ? 'Ringkas' : 'Lihat semua'}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
