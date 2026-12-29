import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { FilterChoices } from '@/components/FilterChoices';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { BOOST_PACKAGES } from '@/data/options';
import { useBoosts, useCatalogTime, useEmployer } from '@/hooks/useEmployer';
import { useAppStore } from '@/store/useAppStore';
import { BOOST_REACH_LABELS, type BoostReach } from '@/types';
import { availableReaches, boostEnd, boostPrice } from '@/utils/boost';
import { expired } from '@/utils/catalog';
import { formatRupiah } from '@/utils/format';

const body = 'text-sm leading-5 text-slate-600 dark:text-slate-300';
const heading = 'text-base font-bold text-slate-900 dark:text-white';
const labels: Record<BoostReach, string> = { national: 'Nasional', nearby: '50 km', city: 'Satu kota' };
const descriptions = {
  national: 'Tampil sebagai unggulan di seluruh Indonesia.',
  nearby: 'Unggulan dalam perkiraan 50 km dari pusat kota lowongan.',
  city: 'Unggulan bagi pencari kerja di kota lowongan.',
};

export default function BoostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = useEmployer().jobs.find(item => item.id === id);
  const active = useBoosts().find(entry => entry.jobId === id);
  const now = useCatalogTime();
  const balance = useAppStore(s => s.balance);
  const boostJob = useAppStore(s => s.boostJob);
  const [reach, setReach] = useState<BoostReach>('national');
  const [packageId, setPackageId] = useState('boost-3');
  const options = job ? availableReaches(job) : [];
  const area = options.includes(reach) ? reach : 'national';
  const plans = job ? BOOST_PACKAGES.filter(plan => !expired(job, boostEnd(plan.days, now))) : [];
  const selected = plans.find(plan => plan.id === packageId) ?? plans[0];
  const amount = selected ? boostPrice(selected.price, area) : 0;
  const unavailable = !job?.active || job.expired;

  function confirm() {
    if (!job || !selected || active || unavailable) return;
    Alert.alert('Aktifkan Boost?', [
      job.title, BOOST_REACH_LABELS[area] + ' · ' + selected.days + ' hari',
      'Saldo simulasi akan dipotong ' + formatRupiah(amount) + '.',
      'Durasi tetap berjalan jika lowongan dijeda.',
    ].join('\n'), [
      { text: 'Batal', style: 'cancel' },
      { text: 'Aktifkan', onPress: async () => {
        if (!await boostJob(job.id, area, selected.id)) {
          Alert.alert('Boost gagal', 'Periksa saldo, status lowongan dan sisa waktu sebelum batas lamaran.');
        }
      } },
    ]);
  }

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-3 px-5 pb-10 pt-6">
      <ScreenHeading title="Boost lowongan" />
      {job && (
        <View className="gap-1 rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
          <Text className="text-xs font-bold uppercase tracking-widest text-lime-800 dark:text-primary">{active ? 'Boost aktif' : 'Simulasi'}</Text>
          <Text className="text-xl font-black text-slate-900 dark:text-white">{job.title}</Text>
          <Text className="text-slate-600 dark:text-slate-300">{job.location} · Tutup {job.deadline.split('-').reverse().join('/')}</Text>
        </View>
      )}
      {unavailable ? (
        <Text className={body}>Lowongan tidak tersedia. Pilih lowongan yang masih aktif.</Text>
      ) : active ? (
        <Card className="gap-2">
          <Text className={heading}>{BOOST_REACH_LABELS[active.reach]}</Text>
          <Text className={body}>Unggulan sampai {new Date(active.expiresAt).toLocaleString('id-ID')}. Paket baru dapat dibeli setelah masa aktif berakhir.</Text>
        </Card>
      ) : !selected ? (
        <Text className={body}>Sisa waktu lamaran kurang dari tiga hari. Perpanjang batas lamaran sebelum membeli paket.</Text>
      ) : (
        <>
          <Card className="gap-1">
            <FilterChoices title="Jangkauan" single options={options} labels={labels} value={[area]}
              onChange={next => setReach(next[0] ?? area)} />
            <Text className={body}>{descriptions[area]}</Text>
          </Card>
          <Card className="gap-2">
            <Text className={heading}>Durasi Boost</Text>
            {plans.map(plan => {
              const checked = selected.id === plan.id;
              return (
                <Pressable key={plan.id} accessibilityRole="radio" accessibilityState={{ checked }}
                  onPress={() => setPackageId(plan.id)}
                  className={checked ? 'min-h-12 flex-row flex-wrap items-center justify-between rounded-xl bg-primary px-3 py-2' :
                    'min-h-12 flex-row flex-wrap items-center justify-between rounded-xl bg-slate-100 px-3 py-2 dark:bg-slate-800'}>
                  <Text className={checked ? 'font-black text-slate-950' : heading}>{plan.days} hari</Text>
                  <Text className={checked ? 'font-black text-slate-950' : heading}>{formatRupiah(boostPrice(plan.price, area))}</Text>
                </Pressable>
              );
            })}
            {plans.length < BOOST_PACKAGES.length && <Text className={body}>Hanya durasi yang selesai sebelum batas lamaran yang tersedia.</Text>}
          </Card>
          <Text className={body}>Saldo simulasi {formatRupiah(balance)}</Text>
          {balance < amount ? (
            <Button title={'Isi saldo · Kurang ' + formatRupiah(amount - balance)} onPress={() => router.push('/(employer)/topup')} />
          ) : (
            <Button title={'Aktifkan · ' + formatRupiah(amount)} onPress={confirm} />
          )}
        </>
      )}
      <Button variant="outline" title="Kelola lowongan" onPress={() => router.replace('/(employer)/jobs')} />
    </ScrollView>
  );
}
