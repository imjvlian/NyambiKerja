import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { usePromo } from '@/hooks/usePromo';
import { boostCost, creditCost, dailyLimit, pointsPerAd } from '@/utils/promo';
import { Button } from './ui/Button';

export function PromoBar() {
  const { state, working, run } = usePromo();
  const [open, setOpen] = useState(false);
  if (!state) return null;
  const capped = state.views >= dailyLimit;
  const missing = boostCost - state.points;
  function confirmBoost() {
    Alert.alert('Aktifkan Boost Freelancer?', 'Tukar ' + boostCost + ' poin untuk menonjolkan layanan aktif di pencarian selama 24 jam.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Aktifkan', onPress: async () => {
        if (await run('boost')) router.push('/freelancer-boost');
      } },
    ]);
  }
  return (
    <View className="mt-3 gap-3 rounded-2xl bg-slate-100 p-3 dark:bg-slate-900">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }}
          className="min-h-12 justify-center" onPress={() => setOpen(!open)}>
          <Text accessibilityLiveRegion="polite" className="font-black text-slate-900 dark:text-white">
            {state.points} poin · Tukar <Ionicons name={open ? 'chevron-up' : 'chevron-down'} />
          </Text>
          <Text className="text-xs text-slate-600 dark:text-slate-300">{state.views}/{dailyLimit} iklan hari ini</Text>
        </Pressable>
        <Pressable accessibilityRole="button" disabled={working || capped}
          onPress={() => void run('earn')}
          className="min-h-12 flex-row items-center gap-2 rounded-xl bg-primary px-3 active:opacity-75 disabled:opacity-60">
          {!capped && <Ionicons name="play-circle" size={20} color="#0f172a" />}
          <Text className="font-bold text-slate-950">
            {working ? 'Memproses…' : capped ? 'Batas tercapai' : 'Tonton iklan uji · +' + pointsPerAd}
          </Text>
        </Pressable>
      </View>
      {open && <>
        <Text className="text-sm text-slate-700 dark:text-slate-200">
          Selesaikan iklan untuk mendapat {pointsPerAd} poin. Poin hanya untuk fitur aplikasi.
        </Text>
        <Button title={'Boost 24 jam · ' + boostCost + ' poin'} disabled={working || missing > 0} onPress={confirmBoost} />
        <Pressable accessibilityRole="button" className="min-h-11 items-center justify-center"
          onPress={() => router.push('/freelancer-boost')}>
          <Text className="font-semibold text-slate-800 dark:text-white">{missing > 0 ? 'Kurang ' + missing + ' poin · ' : ''}Cek syarat Boost ›</Text>
        </Pressable>
        <Button variant="outline" title={'Tema CV Navy · ' + creditCost + ' poin'} onPress={() => router.push('/create-resume')} />
      </>}
    </View>
  );
}
