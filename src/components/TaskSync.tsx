import { Pressable, Text } from 'react-native';
import { refreshTasks, useAppStore } from '@/store/useAppStore';

export function TaskSync({ empty = false }: { empty?: boolean }) {
  const status = useAppStore(s => s.user?.authId && s.taskSync);
  if (!status) return null;
  if (status === 'loading') return <Text className="py-2 text-slate-600 dark:text-slate-300">Memuat tugas…</Text>;
  if (status === 'ready' && !empty) return null;
  return (
    <Pressable onPress={() => void refreshTasks()} accessibilityRole="button"
      className="mt-3 min-h-11 flex-row items-center gap-3 rounded-xl bg-slate-100 px-3 py-2 dark:bg-slate-800">
      <Text className="flex-1 text-sm text-slate-900 dark:text-white">{status === 'failed' ? 'Data tugas belum diperbarui.' : 'Belum ada tugas tersedia.'}</Text>
      <Text className="font-bold text-lime-800 dark:text-primary">Muat ulang</Text>
    </Pressable>
  );
}
