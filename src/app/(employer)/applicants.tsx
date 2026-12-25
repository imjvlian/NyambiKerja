import { View, Text, SafeAreaView, StatusBar, FlatList } from 'react-native';
import { useIsDark } from '../../store/themeStore';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

const MOCK_APPLICANTS = [
  { id: 'app_1', name: 'Budi Santoso', jobTitle: 'Mobile App Developer', status: 'pending' as const, appliedAt: '2026-12-20', avatar: '#D4FF00' },
  { id: 'app_2', name: 'Siti Rahayu', jobTitle: 'Graphic Designer', status: 'pending' as const, appliedAt: '2026-12-19', avatar: '#3B82F6' },
  { id: 'app_3', name: 'Ahmad Fauzi', jobTitle: 'Content Writer', status: 'rejected' as const, appliedAt: '2026-12-18', avatar: '#EF4444' },
];

const STATUS_VARIANTS: Record<string, string> = {
  pending: 'warning',
  accepted: 'success',
  rejected: 'error',
  withdrawn: 'info',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Menunggu',
  accepted: 'Diterima',
  rejected: 'Ditolak',
  withdrawn: 'Ditarik',
};

export default function ApplicantsScreen() {
  const isDark = useIsDark();

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View className="p-4">
        <Text className="text-3xl font-black text-slate-900 dark:text-white mb-1">
          Pelamar
        </Text>
        <Text className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Kelola pelamar lowongan Anda
        </Text>
      </View>

      <FlatList
        data={MOCK_APPLICANTS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Card className="mb-3.5 mx-4" padding={16}>
            <View className="flex-row justify-between items-center p-0">
              <View className="flex-row items-center gap-3">
                <View className="w-11 h-11 rounded-full" style={{ backgroundColor: item.avatar }} />
                <View className="flex-1">
                  <Text className="text-lg font-bold text-slate-900 dark:text-white mb-0.5">
                    {item.name}
                  </Text>
                  <Text className="text-sm text-slate-500 dark:text-slate-400 mb-0.5">
                    {item.jobTitle}
                  </Text>
                  <Text className="text-[10px] text-slate-400">{item.appliedAt}</Text>
                </View>
              </View>
              <View className="gap-2 items-end">
                <Badge variant={STATUS_VARIANTS[item.status] as any}>
                  {STATUS_LABELS[item.status]}
                </Badge>
                <View className="flex-row gap-2 mt-2">
                  <Button title="Terima" onPress={() => {}} variant="primary" className="px-2.5 py-1" />
                  <Button title="Tolak" onPress={() => {}} variant="danger" className="px-2.5 py-1" />
                </View>
              </View>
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

