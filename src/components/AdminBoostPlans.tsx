import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { clientFor } from '@/lib/media';
import { useAppStore } from '@/store/useAppStore';
import type { FreelancerPlan } from '@/utils/freelancerBoost';
import { formatRupiah } from '@/utils/format';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { ScreenHeading } from './ui/ScreenHeading';

type Plan = FreelancerPlan & { active: boolean; purchases: number; running: number; revenue: number };
type Draft = { id: string; price: string; active: boolean };
const body = 'text-sm leading-5 text-slate-600 dark:text-slate-300';
const title = 'text-lg font-black text-slate-900 dark:text-white';

export function AdminBoostPlans() {
  const insets = useSafeAreaInsets();
  const account = useAppStore(s => s.user?.role === 'admin' ? s.user.authId : undefined);
  const [plans, setPlans] = useState<Plan[]>();
  const [failed, setFailed] = useState(false);
  const [request, reload] = useState(() => new AbortController());
  const [draft, edit] = useState<Draft>();
  const [saving, setSaving] = useState(false);
  const locked = useRef(false);

  useFocusEffect(useCallback(() => {
    const controller = request.signal.aborted ? new AbortController() : request;
    async function load() {
      setPlans(undefined);
      setFailed(false);
      edit(undefined);
      if (!account) return;
      try {
        const client = await clientFor(account);
        const { data, error } = await client.rpc('admin_boost_plans').abortSignal(controller.signal);
        if (error || !Array.isArray(data)) throw Error('Plans unavailable');
        if (!controller.signal.aborted) setPlans(data);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [account, request]));

  async function save(change: Draft) {
    if (!account || locked.current) return;
    locked.current = true;
    setSaving(true);
    try {
      const client = await clientFor(account);
      const { error } = await client.rpc('admin_update_boost_plan', {
        package_id: change.id, new_price: Number(change.price), new_active: change.active,
      });
      if (error) throw error;
      if (useAppStore.getState().user?.authId === account) reload(new AbortController());
    } catch {
      if (useAppStore.getState().user?.authId === account) {
        Alert.alert('Perubahan belum terkonfirmasi', 'Periksa koneksi dan muat ulang daftar paket.');
      }
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }

  function confirm(plan: Plan, change: Draft) {
    const message = change.active
      ? 'Paket akan tersedia dengan harga ' + formatRupiah(Number(change.price)) + '.'
      : 'Paket akan disembunyikan dari katalog. Harga tersimpan ' + formatRupiah(Number(change.price)) + '.';
    Alert.alert('Ubah paket ' + plan.name + '?', message + ' Boost yang sudah dibeli tetap berlaku.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Simpan', onPress: () => void save(change) },
    ]);
  }

  const price = Number(draft?.price);
  const valid = !!draft && /^\d+$/.test(draft.price) && price > 0 && price <= 2147483647;
  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-3 px-5 pt-6"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} keyboardShouldPersistTaps="handled">
      <ScreenHeading title="Paket Boost Freelancer" />
      {!account ? <Text className={body}>Halaman ini hanya tersedia untuk admin.</Text>
        : failed ? <Text accessibilityRole="alert" className={body}>Paket belum bisa dimuat. Periksa koneksi dan akses admin.</Text>
        : !plans ? <ActivityIndicator accessibilityLabel="Memuat paket" />
        : !plans.length ? <Text className={body}>Belum ada paket.</Text>
        : <>
          <Card className="gap-1">
            <Text className={body}>Total penjualan simulasi</Text>
            <Text className="text-2xl font-black text-lime-800 dark:text-primary">
              {formatRupiah(plans.reduce((sum, p) => sum + Number(p.revenue), 0))}
            </Text>
            <Text className={body}>Perubahan harga dan status hanya berlaku untuk pembelian baru.</Text>
          </Card>
          {plans.map(plan => (
            <Card key={plan.id} className="gap-3">
              <View className="flex-row items-center gap-2">
                <Text className={'flex-1 ' + title}>{plan.name} · {plan.days} hari</Text>
                <Text className={plan.active ? 'font-bold text-lime-800 dark:text-primary' : body}>
                  {plan.active ? 'Dijual' : 'Nonaktif'}
                </Text>
              </View>
              <View className="gap-1">
                <Text className={title}>{formatRupiah(plan.price)}</Text>
                <Text className={body}>{plan.purchases} pembelian · {plan.running} Boost berjalan</Text>
                <Text className={body}>Penjualan {formatRupiah(plan.revenue)}</Text>
              </View>
              {draft?.id === plan.id ? saving ? <ActivityIndicator accessibilityLabel="Menyimpan paket" /> : <>
                <Input label="Harga paket (Rp)" keyboardType="number-pad" value={draft.price}
                  onChangeText={value => edit({ ...draft, price: value })} />
                {!valid && <Text className="text-sm text-red-700 dark:text-red-300">Masukkan angka 1 sampai 2.147.483.647 tanpa pemisah.</Text>}
                <View className="min-h-12 flex-row items-center justify-between gap-2">
                  <Text className={body}>Tampilkan di katalog</Text>
                  <Switch accessibilityLabel="Tampilkan di katalog" value={draft.active}
                    trackColor={{ true: '#84cc16' }} onValueChange={active => edit({ ...draft, active })} />
                </View>
                <View className="flex-row gap-2">
                  <Button className="flex-1" variant="outline" title="Batal" onPress={() => edit(undefined)} />
                  <Button className="flex-1" title="Simpan" onPress={() => confirm(plan, draft)}
                    disabled={!valid || (draft.active === plan.active && price === plan.price)} />
                </View>
              </> : <Button variant="outline" title="Ubah paket" disabled={!!draft || saving}
                onPress={() => edit({ id: plan.id, price: String(plan.price), active: plan.active })} />}
            </Card>
          ))}
        </>}
      {!!account && (failed || !!plans) && <Button variant="outline" title="Muat ulang" disabled={!!draft || saving}
        onPress={() => reload(new AbortController())} />}
    </ScrollView>
  );
}
