import { Pressable, Text } from 'react-native';
import { refreshRecruitment, useAppStore } from '@/store/useAppStore';

export function RecruitmentSync() {
  const status = useAppStore(s => s.user?.authId && s.recruitmentSync);
  if (!status || status === 'ready') return null;
  if (status === 'loading') return <Text className="py-2 text-sm text-slate-600 dark:text-slate-300">Memuat data rekrutmen…</Text>;
  return (
    <Pressable accessibilityRole="button" onPress={() => void refreshRecruitment()}
      className="my-2 min-h-11 justify-center rounded-xl bg-slate-100 px-3 dark:bg-slate-800">
      <Text className="text-sm font-semibold text-lime-800 dark:text-primary">Data belum diperbarui. Ketuk untuk coba lagi.</Text>
    </Pressable>
  );
}
