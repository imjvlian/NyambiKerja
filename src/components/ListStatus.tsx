import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useAccentColor } from '@/hooks/useAccentColor';
import { refreshProjects, refreshRecruitment, refreshTasks, useAppStore } from '@/store/useAppStore';
import { listState } from '@/utils/screenState';

type Props = {
  source: 'jobs' | 'tasks' | 'projects';
  emptyTitle?: string;
  reloadOnEmpty?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  action?: { label: string; run: () => void };
};

export function ListStatus({ source, emptyTitle, icon, action, reloadOnEmpty }: Props) {
  const sync = useAppStore(s => s.user?.authId
    ? (source === 'tasks' ? s.taskSync : source === 'projects' ? s.projectSync : s.recruitmentSync) ?? 'loading'
    : undefined);
  const accent = useAccentColor();
  const [retrying, setRetrying] = useState(false);
  const state = listState(retrying ? 'loading' : sync, !!emptyTitle);
  if (state === 'ready') return null;
  if (state === 'loading') return (
    <View className="my-2 min-h-16 flex-row items-center justify-center gap-2 rounded-2xl bg-slate-50 dark:bg-slate-900" accessibilityLiveRegion="polite">
      <ActivityIndicator color={accent} />
      <Text className="text-sm text-slate-600 dark:text-slate-300">Memuat data…</Text>
    </View>
  );
  const failed = state === 'failed';
  async function retry() {
    setRetrying(true);
    try {
      const refresh = { jobs: refreshRecruitment, tasks: refreshTasks, projects: refreshProjects };
      await refresh[source]();
    } finally {
      setRetrying(false);
    }
  }
  const button = failed ? { label: 'Coba lagi', run: retry }
    : action ?? (sync && reloadOnEmpty ? { label: 'Muat ulang', run: retry } : undefined);
  return (
    <View className="my-2 items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 dark:border-slate-800 dark:bg-slate-900">
      <Ionicons name={failed ? 'cloud-offline-outline' : icon ?? 'briefcase-outline'} size={28} color={accent} />
      <Text accessibilityLiveRegion="polite" className="text-center font-semibold text-slate-900 dark:text-slate-100">
        {failed ? 'Data belum diperbarui' : emptyTitle}
      </Text>
      {button && (
        <Pressable accessibilityRole="button" onPress={button.run}
          className="min-h-11 justify-center rounded-full bg-lime-100 px-5 py-2 active:opacity-70 dark:bg-lime-950">
          <Text className="text-center font-bold text-lime-900 dark:text-primary">{button.label}</Text>
        </Pressable>
      )}
    </View>
  );
}
