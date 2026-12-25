import { View, Text, TouchableOpacity, Image, type ImageSourcePropType } from 'react-native';
import { useTheme } from '../store/themeStore';
import type { Job } from '../types';

interface JobCardProps {
  job: Job;
  onPress: () => void;
}

export function JobCard({ job, onPress }: JobCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="rounded-xl border overflow-hidden mb-3.5 shadow-sm"
      style={{
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E8F0',
      }}
      activeOpacity={0.7}
    >
      <View className="relative h-[150px]">
        {job.image ? (
          <Image source={{ uri: job.image }} className="w-full h-full" />
        ) : (
          <View className="w-full h-full bg-slate-100 dark:bg-slate-700" />
        )}
        <View className="absolute top-2.5 right-2.5">
          <Text className="text-[10px] font-bold bg-slate-900/85 text-white px-2 py-1 rounded">
            {job.jobType.replace('_', ' ')}
          </Text>
        </View>
      </View>

      <View className="p-3.5">
        <Text className="text-xs font-semibold text-slate-400">{job.company}</Text>
        <Text className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2.5">{job.title}</Text>
        <View className="flex-row gap-3 mb-2.5">
          <Text className="text-sm font-medium text-slate-500">{job.location}</Text>
          <Text className="text-sm font-medium text-slate-500">{job.salary}</Text>
        </View>
        <View className="flex-row gap-2">
          <Text className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded">
            {job.category}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
