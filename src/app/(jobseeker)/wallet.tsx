import { View, Text, SafeAreaView, StatusBar, ScrollView, TouchableOpacity } from 'react-native';
import { useIsDark } from '../../store/themeStore';
import { Card } from '../../components/ui/Card';
import { Link } from 'expo-router';

const MOCK_TRANSACTIONS = [
  { id: 'tx_1', type: 'earning' as const, amount: 50000, description: 'Gaji Mobile App Developer', status: 'completed' as const, createdAt: '2026-12-20' },
  { id: 'tx_2', type: 'earning' as const, amount: 15000, description: 'Task Instagram Follow', status: 'completed' as const, createdAt: '2026-12-19' },
  { id: 'tx_3', type: 'withdrawal' as const, amount: 20000, description: 'Penarikan ke Bank BCA', status: 'pending' as const, createdAt: '2026-12-18' },
];

export default function WalletScreen() {
  const isDark = useIsDark();

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-4 pb-16">
        <View className="mb-5">
          <Text className="text-3xl font-black text-slate-900 dark:text-white mb-1">
            Dompet Saya
          </Text>
          <Text className="text-sm text-slate-500 dark:text-slate-400">
            Kelola saldo dan penarikan
          </Text>
        </View>

        <Card className="mb-5 p-5 items-center">
          <Text className="text-sm text-slate-400 mb-2">Saldo Tersedia</Text>
          <Text className="text-5xl font-black text-slate-900 dark:text-white">Rp65.000</Text>
        </Card>

        <View className="flex-row gap-2.5 mb-6">
          <TouchableOpacity className="flex-1 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 items-center" onPress={() => {}}>
            <Text className="text-sm font-semibold text-slate-500">Top Up</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 items-center" onPress={() => {}}>
            <Text className="text-sm font-semibold text-slate-500">Tarik Saldo</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 items-center" onPress={() => {}}>
            <Text className="text-sm font-semibold text-slate-500">Riwayat</Text>
          </TouchableOpacity>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-bold text-slate-900 dark:text-white mb-3">
            Transaksi Terbaru
          </Text>
          {MOCK_TRANSACTIONS.map((tx) => (
            <Card key={tx.id} className="mb-2.5 p-3.5 flex-row justify-between items-center">
              <View className="flex-1">
                <Text className="text-sm font-semibold text-slate-900 dark:text-white mb-0.5">
                  {tx.description}
                </Text>
                <Text className="text-[10px] text-slate-400">{tx.createdAt}</Text>
              </View>
              <Text
                className={[
                  'text-sm font-bold',
                  tx.type === 'earning' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400',
                ].filter(Boolean).join(' ')}
              >
                {tx.type === 'earning' ? '+' : '-'}Rp{tx.amount.toLocaleString('id-ID')}
              </Text>
            </Card>
          ))}
        </View>

        <View className="h-[80px]" />
      </ScrollView>
    </SafeAreaView>
  );
}

