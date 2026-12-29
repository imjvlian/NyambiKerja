import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FreelancerBoostPayment, type BoostReceipt } from '@/components/FreelancerBoostPayment';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { useAccentColor } from '@/hooks/useAccentColor';
import { getSupabase } from '@/lib/supabase';
import { formatRupiah } from '@/utils/format';
import { refreshWallet, useAppStore } from '@/store/useAppStore';
import { profileCompletion } from '@/utils/profileCompletion';
import { nextBoostRefresh } from '@/utils/boostTiming';
import { boostQuote, boostRequirements, minimumProfile, type FreelancerPlan } from '@/utils/freelancerBoost';

type Stats = { impressions: number; visits: number; chats: number };

function BoostStats() {
  const [stats, setStats] = useState<Stats | null>();
  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const { data, error } = await getSupabase().rpc('my_boost_stats').abortSignal(controller.signal).single<Stats>();
        if (!controller.signal.aborted) setStats(error ? null : data);
      } catch {
        if (!controller.signal.aborted) setStats(null);
      }
    }
    void load();
    return () => controller.abort();
  }, []));
  return (
    <Card className="gap-3">
      <Text className="text-base font-black text-slate-900 dark:text-white">Statistik semua Boost</Text>
      {stats ? <View className="flex-row gap-1">
        {Object.entries({ Tayangan: stats.impressions, Kunjungan: stats.visits, 'Klik chat': stats.chats }).map(([key, count]) =>
          <View key={key} className="flex-1 items-center rounded-xl bg-slate-100 py-3 dark:bg-slate-800">
            <Text className="text-xl font-black text-slate-900 dark:text-white">{count}</Text>
            <Text className="text-xs text-slate-600 dark:text-slate-300">{key}</Text>
          </View>)}
      </View> : <Text className="text-slate-600 dark:text-slate-300">{stats === null ? 'Statistik belum tersedia.' : 'Memuat statistik…'}</Text>}
      <Text className="text-xs leading-5 text-slate-600 dark:text-slate-300">
        Tiap aktivitas dihitung sekali per perusahaan per hari (UTC) untuk setiap Boost.
      </Text>
    </Card>
  );
}

function ServicePromotion({ busy }: { busy: boolean }) {
  const needsService = useAppStore(s => s.projectSync === 'ready' &&
    !s.projectPosts?.some(p => p.active && p.side === 'worker' && p.author === s.user?.authId));
  return (
    <View className="gap-2">
      <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">
        Layanan yang sesuai pencarian bergilir di posisi teratas setiap 15 menit.
      </Text>
      {needsService && (
        <Button variant="outline" title="Terbitkan layanan" disabled={busy}
          onPress={() => router.push({ pathname: '/projects', params: { tab: 'publish' } })} />
      )}
    </View>
  );
}

function Requirement({ ready, label, onPress }: { ready: boolean; label: string; onPress: () => void }) {
  const accent = useAccentColor();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label + (ready ? ', terpenuhi' : ', lengkapi')}
      onPress={onPress} className="min-h-12 flex-row items-center gap-2 active:opacity-60">
      <Ionicons name={ready ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={ready ? accent : '#94A3B8'} />
      <Text className="flex-1 text-sm font-semibold text-slate-900 dark:text-white">{label}</Text>
      <Text className="text-sm font-bold text-lime-800 dark:text-primary">{ready ? 'Lihat' : 'Lengkapi'}</Text>
      <Ionicons name="chevron-forward" size={16} color={accent} />
    </Pressable>
  );
}

export default function FreelancerBoost() {
  const accent = useAccentColor();
  const insets = useSafeAreaInsets();
  const [plans, setPlans] = useState<FreelancerPlan[]>();
  const [active, setActive] = useState<BoostReceipt>();
  const [busy, setBusy] = useState(false);
  const [selection, select] = useState<string>();
  const user = useAppStore(s => s.user);
  const skills = useAppStore(s => s.skills);
  const portfolios = useAppStore(s => s.portfolios);
  const balance = useAppStore(s => s.walletSync === 'ready' ? s.balance : undefined);
  const { percent } = profileCompletion(user, skills);
  const requirements = boostRequirements(percent, portfolios);
  const selected = plans?.find(plan => plan.id === selection) ?? plans?.[0];
  const quote = selected && boostQuote(selected, balance);
  const [failed, setFailed] = useState(false);
  const [request, setRequest] = useState(() => new AbortController());

  useFocusEffect(useCallback(() => {
    const controller = request.signal.aborted ? new AbortController() : request;
    async function load() {
      setFailed(false);
      setPlans(undefined);
      try {
        const client = getSupabase();
        const [catalog, current] = await Promise.all([
          client.from('freelancer_boost_plans').select('id,name,days,price').eq('active', true)
            .order('days').abortSignal(controller.signal),
          client.rpc('current_freelancer_boost').abortSignal(controller.signal).maybeSingle<BoostReceipt>(),
        ]);
        if (catalog.error || current.error) throw Error('Boost belum tersedia');
        if (!controller.signal.aborted) {
          setPlans(catalog.data);
          setActive(current.data ?? undefined);
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    void refreshWallet();
    return () => controller.abort();
  }, [request]));

  const reload = () => setRequest(new AbortController());
  useFocusEffect(useCallback(() => {
    if (!active || failed) return;
    const timer = setTimeout(() => setRequest(new AbortController()), nextBoostRefresh(active.expires_at, Date.now()));
    return () => clearTimeout(timer);
  }, [active, failed]));
  if (active && !failed) return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-4 px-5 pt-6 pb-10">
      <ScreenHeading title="Boost Freelancer" />
      <Card className="gap-4">
        <Ionicons name="checkmark-circle" size={40} color={accent} />
        <Text className="text-xl font-black text-slate-900 dark:text-white">{active.plan_name} aktif</Text>
        <Text className="text-base text-slate-700 dark:text-slate-200">
          {active.price ? formatRupiah(active.price) : 'Poin promo'} · Berlaku hingga {new Date(active.expires_at).toLocaleString('id-ID')}
        </Text>
        <Text className="text-sm text-slate-600 dark:text-slate-300">
          {active.price ? 'Saldo simulasi telah dipotong.' : 'Boost dari poin tidak memotong saldo.'}
        </Text>
        <ServicePromotion busy={busy} />
        {!!active.price && <Button title="Lihat riwayat dompet" onPress={() => router.push('/(jobseeker)/wallet')} />}
        <Button variant="outline" title="Perbarui status" onPress={reload} />
      </Card>
      <BoostStats />
    </ScrollView>
  );

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-3 px-5 pt-6"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
      <ScreenHeading title="Boost Freelancer" />
      <ServicePromotion busy={busy} />
      <Card>
        <View className="mb-1 flex-row items-center justify-between">
          <Text className="text-base font-black text-slate-900 dark:text-white">Syarat promosi</Text>
          <Text className="text-sm font-bold text-lime-800 dark:text-primary">
            {requirements.eligible ? 'Terpenuhi' : Number(requirements.profileReady) + Number(requirements.portfolioReady) + ' dari 2'}
          </Text>
        </View>
        <Requirement label={'Profil ' + percent + '% · minimal ' + minimumProfile + '%'} ready={requirements.profileReady}
          onPress={() => router.push({ pathname: '/(jobseeker)/edit-profile', params: { field: 'all' } })} />
        <View className="h-px bg-slate-200 dark:bg-slate-700" />
        <Requirement label="Minimal 1 karya portofolio" ready={requirements.portfolioReady}
          onPress={() => router.push(requirements.portfolioReady ? '/(jobseeker)/profile' : '/(jobseeker)/portfolio/upload')} />
      </Card>
      <Text className="mt-1 text-lg font-black text-slate-900 dark:text-white">Pilih paket</Text>
      {failed ? (
        <Card className="gap-3">
          <Text className="text-slate-700 dark:text-slate-300">Paket belum dapat dimuat.</Text>
          <Button title="Coba lagi" onPress={reload} />
        </Card>
      ) : !plans ? <ActivityIndicator accessibilityLabel="Memuat paket" color={accent} />
        : !plans.length ? <Text className="text-slate-600 dark:text-slate-300">Belum ada paket aktif.</Text>
        : plans.map(plan => {
          const checked = plan.id === selected?.id;
          return (
            <Pressable key={plan.id} accessibilityRole="radio" accessibilityState={{ checked }}
              disabled={busy} onPress={() => select(plan.id)}
              className={`flex-row items-center gap-3 rounded-2xl border px-4 py-3 active:opacity-70 ${checked
                ? 'border-lime-600 bg-lime-50 dark:border-primary dark:bg-lime-950'
                : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
              <Ionicons name={checked ? 'radio-button-on' : 'radio-button-off'} size={21} color={checked ? accent : '#94A3B8'} />
              <View className="flex-1">
                <Text className="text-base font-bold text-slate-900 dark:text-white">{plan.name}</Text>
                <Text className="text-sm text-slate-600 dark:text-slate-300">{plan.days} hari</Text>
              </View>
              <View className="items-end">
                <Text className="text-base font-black text-slate-900 dark:text-white">{formatRupiah(plan.price)}</Text>
                <Text className="text-xs text-slate-600 dark:text-slate-300">{formatRupiah(boostQuote(plan, balance).daily)}/hari</Text>
              </View>
            </Pressable>
          );
        })}
      {selected && quote && (
        <Card className="gap-3">
          <View className="flex-row flex-wrap justify-between gap-1">
            <Text className="font-bold text-slate-900 dark:text-white">{selected.name} · {selected.days} hari</Text>
            <Text className="text-lg font-black text-slate-900 dark:text-white">{formatRupiah(selected.price)}</Text>
          </View>
          {balance === undefined ? (
            <Button variant="outline" title="Perbarui saldo" onPress={() => void refreshWallet()} />
          ) : (
            <View className="flex-row flex-wrap justify-between gap-2">
              <Text className="text-sm text-slate-600 dark:text-slate-300">Saldo {formatRupiah(balance)}</Text>
              <Text className={quote.remaining === undefined ? 'font-bold text-amber-800 dark:text-amber-300' : 'font-bold text-lime-800 dark:text-primary'}>
                {quote.remaining === undefined ? 'Kurang ' + formatRupiah(quote.shortfall!) : 'Sisa ' + formatRupiah(quote.remaining)}
              </Text>
            </View>
          )}
          <FreelancerBoostPayment key={[selected.id, selected.price, selected.days].join('-')} plan={selected} eligible={requirements.eligible} profileReady={requirements.profileReady}
            balance={balance} busy={busy} setBusy={setBusy} onPaid={setActive} onRefresh={reload} />
        </Card>
      )}
      <BoostStats />
    </ScrollView>
  );
}
