import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { useAccentColor } from '@/hooks/useAccentColor';
import { getSupabase } from '@/lib/supabase';
import { formatRupiah } from '@/utils/format';

type Plan = { id: string; name: string; days: number; price: number };

export default function FreelancerBoost() {
  const accent = useAccentColor();
  const insets = useSafeAreaInsets();
  const [plans, setPlans] = useState<Plan[]>();
  const [failed, setFailed] = useState(false);
  const [request, setRequest] = useState(() => new AbortController());

  useFocusEffect(useCallback(() => {
    const controller = request.signal.aborted ? new AbortController() : request;
    async function load() {
      setFailed(false);
      setPlans(undefined);
      try {
        const { data, error } = await getSupabase().from('freelancer_boost_plans')
          .select('id,name,days,price').eq('active', true).order('days').abortSignal(controller.signal);
        if (error) throw error;
        if (!controller.signal.aborted) setPlans(data);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [request]));

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-3 px-5 pt-6"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
      <ScreenHeading title="Boost Freelancer" />
      <View className="gap-3 rounded-3xl bg-lime-100 p-5 dark:bg-lime-950">
        <View className="flex-row items-center gap-2">
          <Ionicons name="rocket-outline" size={22} color={accent} />
          <Text className="text-xs font-bold uppercase tracking-widest text-lime-900 dark:text-primary">Pratinjau paket</Text>
        </View>
        <Text className="text-xl font-black text-slate-950 dark:text-white">Bantu pemberi kerja menemukan profilmu</Text>
        <Text className="text-sm leading-5 text-slate-700 dark:text-slate-200">
          Profil yang dipromosikan akan diberi label Dipromosikan di hasil pencarian yang relevan.
        </Text>
      </View>
      <Text className="mt-2 text-lg font-black text-slate-900 dark:text-white">Durasi dan harga</Text>
      {failed ? (
        <Card className="gap-3">
          <Text className="text-slate-700 dark:text-slate-300">Paket belum dapat dimuat.</Text>
          <Button title="Coba lagi" onPress={() => setRequest(new AbortController())} />
        </Card>
      ) : !plans ? <ActivityIndicator accessibilityLabel="Memuat paket" color={accent} />
        : !plans.length ? <Text className="text-slate-600 dark:text-slate-300">Belum ada paket aktif.</Text>
        : plans.map(plan => (
          <Card key={plan.id} className="flex-row items-center gap-3">
            <View className="w-14 items-center rounded-xl bg-slate-100 py-2 dark:bg-slate-800">
              <Text className="text-xl font-black text-slate-900 dark:text-white">{plan.days}</Text>
              <Text className="text-xs font-semibold text-slate-600 dark:text-slate-300">hari</Text>
            </View>
            <Text className="flex-1 text-base font-bold text-slate-900 dark:text-white">{plan.name}</Text>
            <View className="items-end gap-1">
              <Text className="text-base font-black text-slate-900 dark:text-white">{formatRupiah(plan.price)}</Text>
              <Text className="text-xs font-semibold text-lime-800 dark:text-primary">
                {formatRupiah(Math.round(plan.price / plan.days))}/hari
              </Text>
            </View>
          </Card>
        ))}
      <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">
        Harga masih dalam tahap uji. Pembelian belum dibuka dan saldo tidak akan dipotong.
      </Text>
    </ScrollView>
  );
}
