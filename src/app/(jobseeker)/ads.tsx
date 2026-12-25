import { View, Text, SafeAreaView, StatusBar, ScrollView, TouchableOpacity } from 'react-native';
import { useIsDark } from '../../store/themeStore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Link } from 'expo-router';

const MOCK_ADS = [
  { id: 'ad_1', title: 'Tonton Video Iklan', reward: 100, type: 'video' as const },
  { id: 'ad_2', title: 'Klik Banner Promo', reward: 50, type: 'banner' as const },
  { id: 'ad_3', title: 'Iklan Layar Penuh', reward: 200, type: 'interstitial' as const },
];

export default function AdsScreen() {
  const isDark = useIsDark();

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-4 pb-16">
        <View className="mb-5">
          <Text className="text-3xl font-black text-slate-900 dark:text-white mb-1">
            Task dari Iklan
          </Text>
          <Text className="text-sm text-slate-500 dark:text-slate-400">
            Tonton iklan dan dapatkan saldo poin
          </Text>
        </View>

        {MOCK_ADS.map((ad) => (
          <Card key={ad.id} className="mb-3.5 p-0">
            <View className="flex-row justify-between items-center p-4">
              <View className="flex-1">
                <Text className="text-lg font-bold text-slate-900 dark:text-white mb-0.5">
                  {ad.title}
                </Text>
                <Text className="text-sm text-slate-400">
                  {ad.type === 'video' ? 'Video' : ad.type === 'banner' ? 'Banner' : 'Layar Penuh'}
                </Text>
              </View>
              <Text className="text-lg font-black text-green-600 dark:text-green-400">
                +{ad.reward} poin
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {}}
              className="bg-lime-500 px-4 py-2.5 rounded-lg"
              activeOpacity={0.7}
            >
              <Text className="text-sm font-bold text-slate-900">Mulai</Text>
            </TouchableOpacity>
          </Card>
        ))}

        <View className="mt-6 p-4 rounded-xl border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
          <Text className="text-lg font-bold text-slate-900 dark:text-white mb-2">
            Bagaimana cara kerja?
          </Text>
          <Text className="text-sm text-slate-500 leading-[20px]">
            1. Pilih iklan di atas
            {'\n'}2. Tonton hingga selesai
            {'\n'}3. Saldo akan masuk otomatis ke dompet Anda
          </Text>
        </View>

        <View className="h-[80px]" />
      </ScrollView>
    </SafeAreaView>
  );
}

