import { View, Text, SafeAreaView, StatusBar, ScrollView, TouchableOpacity } from 'react-native';
import { useIsDark } from '../../store/themeStore';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const MOCK_SUBMISSIONS = [
  { id: 'sub_1', gigTitle: 'Follow Instagram', jobSeekerName: 'Budi Santoso', proof: 'Screenshot', status: 'pending' as const, submittedAt: '2026-12-20' },
  { id: 'sub_2', gigTitle: 'Review Google Maps', jobSeekerName: 'Siti Rahayu', proof: 'Screenshot', status: 'approved' as const, submittedAt: '2026-12-19' },
  { id: 'sub_3', gigTitle: 'Like TikTok', jobSeekerName: 'Ahmad Fauzi', proof: 'Screenshot', status: 'rejected' as const, submittedAt: '2026-12-18' },
];

const STATUS_LABELS: Record<string, string> = {
  pending: 'Menunggu Verifikasi',
  approved: 'Disetujui',
  rejected: 'Ditolak',
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'text-orange-600 dark:text-orange-400',
  approved: 'text-green-600 dark:text-green-400',
  rejected: 'text-red-600 dark:text-red-400',
};

export default function VerifyScreen() {
  const isDark = useIsDark();

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View className="p-4">
        <Text className="text-3xl font-black text-slate-900 dark:text-white mb-1">
          Verifikasi Task
        </Text>
        <Text className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Verifikasi bukti task dari pencari kerja
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} className="px-4 pb-16">
        {MOCK_SUBMISSIONS.map((sub) => (
          <Card key={sub.id} className="mb-3.5 mx-4" padding={16}>
            <View className="flex-row justify-between items-start p-0">
              <View className="flex-1">
                <Text className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                  {sub.gigTitle}
                </Text>
                <Text className="text-sm text-slate-500 dark:text-slate-400 mb-0.5">
                  {sub.jobSeekerName}
                </Text>
                <Text className="text-[10px] text-slate-400 mb-0.5">Bukti: {sub.proof}</Text>
                <Text className="text-[10px] text-slate-400">{sub.submittedAt}</Text>
              </View>
              <View className="items-end mt-2">
                <Text className={[STATUS_COLORS[sub.status], 'text-sm font-semibold mb-2'].filter(Boolean).join(' ')}>
                  {STATUS_LABELS[sub.status]}
                </Text>
                {sub.status === 'pending' && (
                  <View className="flex-row gap-2">
                    <TouchableOpacity
                      onPress={() => {}}
                      className="px-3 py-1 rounded bg-green-600 dark:bg-green-500"
                      activeOpacity={0.7}
                    >
                      <Text className="text-xs font-bold text-white">Setujui</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {}}
                      className="px-3 py-1 rounded bg-red-600 dark:bg-red-500"
                      activeOpacity={0.7}
                    >
                      <Text className="text-xs font-bold text-white">Tolak</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </Card>
        ))}
      </ScrollView>

      <View className="h-[80px]" />
    </SafeAreaView>
  );
}

