import { View, Text, SafeAreaView, StatusBar, FlatList } from 'react-native';
import { useIsDark } from '../../store/themeStore';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const MOCK_APPLICATIONS = [
  { id: 'app_1', jobTitle: 'Mobile App Developer', company: 'TechSolusi Indonesia', status: 'pending' as const, appliedAt: '2026-12-20' },
  { id: 'app_2', jobTitle: 'Graphic Designer', company: 'Kreasi Visual', status: 'rejected' as const, appliedAt: '2026-12-18' },
  { id: 'app_3', jobTitle: 'Content Writer', company: 'Media Nusantara', status: 'accepted' as const, appliedAt: '2026-12-15' },
];

const STATUS_LABELS: Record<string, string> = {
  pending: 'Menunggu',
  accepted: 'Diterima',
  rejected: 'Ditolak',
  withdrawn: 'Ditarik',
};

const STATUS_VARIANTS: Record<string, string> = {
  pending: 'warning',
  accepted: 'success',
  rejected: 'error',
  withdrawn: 'info',
};

export default function ApplicationsScreen() {
  const isDark = useIsDark();

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View className="p-4">
        <Text className="text-3xl font-black text-slate-900 dark:text-white mb-1">
          Lamaran Saya
        </Text>
        <Text className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Kelola status lamaran pekerjaan
        </Text>
      </View>

      <FlatList
        data={MOCK_APPLICATIONS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Card className="mb-3.5 mx-4" padding={16}>
            <View className="flex-row justify-between items-center p-0">
              <View className="flex-1">
                <Text className="text-lg font-bold text-slate-900 dark:text-white mb-0.5">
                  {item.jobTitle}
                </Text>
                <Text className="text-sm text-slate-500 dark:text-slate-400 mb-0.5">
                  {item.company}
                </Text>
                <Text className="text-[10px] text-slate-400">{item.appliedAt}</Text>
              </View>
              <Badge variant={STATUS_VARIANTS[item.status] as any}>
                {STATUS_LABELS[item.status]}
              </Badge>
            </View>
          </Card>
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 4, paddingBottom: 80 }}
      />

      <View className="h-[80px]" />
    </SafeAreaView>
  );
}

