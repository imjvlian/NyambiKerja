import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import type { Job } from '@/types';
import { formatRupiah } from '@/utils/format';

interface Props {
  job: Job;
  onPress: () => void;
  matchPercent?: number;
  boosted?: boolean;
  distanceLabel?: string;
  showPublication?: boolean;
  isSaved?: boolean;
  onSave?: () => void;
}

export function JobCard({ job, onPress, matchPercent, boosted, distanceLabel, showPublication, isSaved, onSave }: Props) {
  return (
    <Pressable
      onPress={onPress}
      className="w-full mb-3 rounded-2xl border border-slate-200 bg-white p-4 active:opacity-80 dark:border-slate-800 dark:bg-slate-900">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-xs font-semibold uppercase text-slate-400">{job.company}</Text>
          <Text className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{job.title}</Text>
        </View>
        <Pressable
          onPress={onSave}
          className="p-1">
          <Ionicons
            name={isSaved ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={isSaved ? '#D4FF00' : '#94A3B8'}
          />
        </Pressable>
      </View>
      <Text className="mt-2 text-sm text-slate-500 dark:text-slate-300">
        {showPublication ? job.location.split('(')[0].trim() : job.location} · {formatRupiah(job.salary)}/{job.salaryType}
        {distanceLabel ? ` · ${distanceLabel}` : ''}
      </Text>
      <View className="mt-3 flex-row flex-wrap gap-2">
        {boosted ? <Badge label="Unggulan" variant="accent" /> : null}
        <Badge label={job.category} variant="neutral" />
        {matchPercent !== undefined && matchPercent > 0 ? <Badge label={`${matchPercent}% sesuai keahlian`} variant="accent" /> : null}
        {showPublication && (
          <Text className="ml-auto self-center text-xs text-slate-500 dark:text-slate-400">
            {job.workMode} · {new Date(job.publishedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
