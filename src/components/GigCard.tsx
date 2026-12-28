import { useCatalogTime } from '@/hooks/useEmployer';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import type { Gig, GigPlatform } from '@/types';
import { formatRupiah } from '@/utils/format';
import { useAppStore } from '@/store/useAppStore';

const ICONS: Record<GigPlatform, keyof typeof Ionicons.glyphMap> = {
  instagram: 'logo-instagram',
  google_maps: 'location-outline',
  tiktok: 'musical-notes-outline',
  youtube: 'logo-youtube',
  other: 'clipboard-outline',
};

const LABELS: Record<GigPlatform, string> = {
  instagram: 'Instagram',
  google_maps: 'Google Maps',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  other: 'Lainnya',
};

interface Props {
  gig: Gig;
  onPress: () => void;
}

export function GigCard({ gig, onPress }: Props) {
  const now = useCatalogTime();
  const claim = useAppStore(s => s.gigClaims[gig.id]);
  const label = claim && ({
    claimed: claim.deadlineAt > now ? 'Sedang dikerjakan' : 'Waktu habis',
    verified: 'Disetujui', submitted: 'Menunggu verifikasi', rejected: 'Ditolak', expired: 'Waktu habis',
  })[claim.status];
  const theme = useAppStore((s) => s.theme);
  return (
    <Pressable
      onPress={onPress}
      className="w-full mb-3 rounded-2xl border border-slate-200 bg-white p-4 active:opacity-80 dark:border-slate-800 dark:bg-slate-900">
      <View className="flex-row items-center gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-xl bg-primary/25 dark:bg-primary/20">
          <Ionicons name={ICONS[gig.platform]} size={22} color={theme === 'dark' ? '#D4FF00' : '#0F172A'} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-bold text-slate-900 dark:text-white">{gig.title}</Text>
          <Text className="text-sm text-slate-500 dark:text-slate-300">
            {LABELS[gig.platform]} · {label ?? `sisa ${gig.remainingQuota}/${gig.quota}`}
          </Text>
        </View>
        <Text className="text-base font-black text-slate-900 dark:text-primary">{formatRupiah(gig.reward)}</Text>
      </View>
    </Pressable>
  );
}
