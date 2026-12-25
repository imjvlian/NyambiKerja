import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../store/themeStore';
import type { Gig } from '../types';

interface GigCardProps {
  gig: Gig;
  onPress: () => void;
}

export function GigCard({ gig, onPress }: GigCardProps) {
  const platformIcons: Record<string, string> = {
    instagram: '📸',
    google_maps: '🗺️',
    tiktok: '🎵',
    youtube: '▶️',
    other: '📋',
  };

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
      <View className="flex-row justify-between items-center p-3.5 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
        <View className="w-11 h-11 rounded-lg bg-lime-500/20 flex-row items-center justify-center">
          <Text className="text-lg">{platformIcons[gig.platform] || '📋'}</Text>
        </View>
        <Text className="text-lg font-black text-slate-900">{gig.reward}</Text>
      </View>

      <View className="p-3.5">
        <Text className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1.5">{gig.title}</Text>
        <Text className="text-sm text-slate-500 mb-2.5">{gig.description}</Text>
        <View className="flex-row gap-3">
          <Text className="text-sm font-medium text-slate-400">{gig.platform.replace('_', ' ')}</Text>
          <Text className="text-sm font-medium text-slate-400">{gig.remainingQuota} tersisa</Text>
        </View>
      </View>

      <View className="p-3.5 border-t border-slate-200 dark:border-slate-700">
        <Text className="text-sm font-bold text-blue-600 dark:text-blue-400">Bukti: {gig.proofRequired}</Text>
      </View>
    </TouchableOpacity>
  );
}
