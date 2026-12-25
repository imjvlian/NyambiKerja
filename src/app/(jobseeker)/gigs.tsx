import { View, Text, SafeAreaView, StatusBar, FlatList } from 'react-native';
import { useIsDark } from '../../store/themeStore';
import { GigCard } from '../../components/GigCard';
import type { Gig } from '../../types';

const MOCK_GIGS: Gig[] = [
  {
    id: 'gig_1',
    employerId: 'emp_1',
    title: 'Follow Instagram & Like Posting',
    description: 'Follow akun Instagram dan like 3 postingan terbaru.',
    category: 'social_media',
    platform: 'instagram',
    reward: 2500,
    rewardType: 'per_task',
    location: 'Online',
    quota: 100,
    remainingQuota: 45,
    isActive: true,
    createdAt: '2026-12-20',
    proofRequired: 'Screenshot',
  },
  {
    id: 'gig_2',
    employerId: 'emp_2',
    title: 'Review Google Maps',
    description: 'Berikan ulasan 5 bintang untuk kafe di tempat Anda.',
    category: 'review',
    platform: 'google_maps',
    reward: 5000,
    rewardType: 'per_task',
    location: 'Lokasi Anda',
    quota: 50,
    remainingQuota: 12,
    isActive: true,
    createdAt: '2026-12-19',
    proofRequired: 'Screenshot',
  },
  {
    id: 'gig_3',
    employerId: 'emp_3',
    title: 'Like Video TikTok',
    description: 'Like dan tonton video TikTok hingga selesai.',
    category: 'social_media',
    platform: 'tiktok',
    reward: 1500,
    rewardType: 'per_task',
    location: 'Online',
    quota: 200,
    remainingQuota: 89,
    isActive: true,
    createdAt: '2026-12-18',
    proofRequired: 'Screenshot',
  },
];

export default function GigsScreen() {
  const isDark = useIsDark();

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View className="p-4">
        <Text className="text-3xl font-black text-slate-900 dark:text-white mb-1">
          Sampingan Cepat
        </Text>
        <Text className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Kerjakan task sederhana dan dapatkan hadiah
        </Text>
      </View>

      <FlatList
        data={MOCK_GIGS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <GigCard gig={item} onPress={() => {}} />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 4, paddingBottom: 80 }}
      />
    </SafeAreaView>
  );
}

