import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBrand } from './AppBrand';

function OpportunityArt() {
  const { width, height } = useWindowDimensions();
  const scale = Math.min(1.2, (width - 32) / 320, Math.max(0.68, height / 780));
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" pointerEvents="none"
      className="grow items-center justify-center" style={{ minHeight: scale * 255 }}>
      <View style={{ width: 320, height: 254, position: 'absolute', transform: [{ scale }] }}>
        <View className="absolute left-[46px] top-3 h-[230px] w-[230px] rounded-full bg-lime-100 dark:bg-slate-900" />
        <View className="absolute left-[29px] top-[48px] h-[150px] w-[264px] rounded-[100px] border border-lime-600/40 dark:border-lime-300/30"
          style={{ transform: [{ rotate: '-26deg' }] }} />
        <View className="absolute left-[94px] top-[30px] h-44 w-36 rounded-[22px] bg-lime-500"
          style={{ transform: [{ rotate: '15deg' }] }} />
        <View className="absolute left-[68px] top-[26px] h-[175px] w-[146px] gap-2 rounded-[22px] border-2 border-slate-800 bg-white p-4"
          style={{ transform: [{ rotate: '-12deg' }] }}>
          <View className="h-11 w-11 items-center justify-center rounded-full bg-slate-200">
            <Ionicons name="person" size={27} color="#1e293b" />
          </View>
          <View className="mt-1 h-2 w-20 rounded-full bg-slate-800" />
          <View className="h-1.5 w-24 rounded-full bg-slate-300" />
          <View className="h-1.5 w-16 rounded-full bg-slate-300" />
        </View>
        <View className="absolute bottom-6 right-[48px] h-[100px] w-[144px] rounded-[21px] border-[3px] border-slate-950 bg-[#A8D400]"
          style={{ transform: [{ rotate: '9deg' }] }}>
          <View className="absolute -top-6 left-[43px] h-10 w-[52px] rounded-[14px] border-[8px] border-slate-950" />
          <View className="absolute -left-[3px] -top-[3px] h-[59px] w-[144px] items-center justify-end rounded-[21px] border-[3px] border-slate-950 bg-primary">
            <View className="-mb-3 h-6 w-8 rounded-lg border-[3px] border-slate-950 bg-white" />
          </View>
        </View>
        <View className="absolute left-8 top-[138px] h-[54px] w-[54px] items-center justify-center rounded-full border-[3px] border-white bg-slate-900">
          <Ionicons name="checkmark" color="#D4FF00" size={32} />
        </View>
        <View className="absolute right-9 top-10"><Ionicons name="sparkles" size={32} color="#91C532" /></View>
        <View className="absolute left-9 top-[58px] h-3 w-3 rounded-full bg-lime-500" />
        <View className="absolute bottom-7 left-[103px] h-2 w-2 rounded-full bg-lime-500" />
      </View>
    </View>
  );
}

export function Landing() {
  const { bottom } = useSafeAreaInsets();
  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerStyle={{ flexGrow: 1, paddingBottom: Math.max(12, bottom) }}>
      <View className="w-full max-w-lg grow self-center px-6 pt-5">
        <AppBrand />
        <OpportunityArt />
        <Text accessibilityRole="header" className="text-[36px] font-black leading-[41px] tracking-tight text-slate-950 dark:text-white">
          Kerja sesuai{'\n'}<Text className="text-lime-700 dark:text-primary">ritmemu.</Text>
        </Text>
        <Text className="mb-6 mt-3 text-base leading-6 text-slate-600 dark:text-slate-300">
          Temukan lowongan, ambil kerja sampingan, atau cari orang yang tepat untuk timmu.
        </Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/(auth)/register')}
          className="min-h-14 flex-row items-center justify-center gap-3 rounded-2xl bg-primary px-5 active:opacity-75">
          <Text className="text-base font-black text-slate-950">Buat akun</Text>
          <Ionicons name="arrow-forward" size={20} color="#020617" />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push('/(auth)/login')}
          className="mt-3 min-h-14 items-center justify-center rounded-2xl border border-slate-300 dark:border-slate-600">
          <Text className="text-base font-bold text-slate-900 dark:text-white">Masuk</Text>
        </Pressable>
        <View className="mt-2 flex-row flex-wrap items-center justify-center gap-x-4">
          {(['terms','privacy'] as const).map(page => (
            <Pressable key={page} accessibilityRole="link" className="min-h-11 justify-center" onPress={() => router.push(page === 'terms' ? '/(legal)/terms' : '/(legal)/privacy')}>
              <Text className="text-xs font-semibold text-slate-600 dark:text-slate-400">{page === 'terms' ? 'Syarat & ketentuan' : 'Kebijakan privasi'}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
