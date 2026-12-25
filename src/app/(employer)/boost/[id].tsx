import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { BOOST_PACKAGES, JOBS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';
import { BOOST_REACH_LABELS, type BoostReach } from '@/types';

const METHODS = ['QRIS', 'Virtual Account', 'E-Wallet'];

const BENEFITS = [
  'Posisi teratas pada hasil pencarian pencari kerja',
  'Label Unggulan pada kartu lowongan',
  'Jangkauan hingga tiga kali lebih luas',
];

const REACH_OPTIONS: { value: BoostReach; label: string; desc: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'national', label: 'Nasional', desc: 'Tampil untuk semua pencari kerja di seluruh Indonesia', icon: 'globe-outline' },
  { value: 'nearby', label: 'Terdekat (50 km)', desc: 'Hanya pencari dalam radius 50 km dari lokasi lowongan · 20% lebih hemat', icon: 'locate-outline' },
  { value: 'city', label: 'Kota Lowongan Saja', desc: 'Hanya pencari yang berlokasi di kota yang sama · 40% lebih hemat', icon: 'location-outline' },
];

const REACH_MULTIPLIER: Record<BoostReach, number> = {
  national: 1,
  nearby: 0.8,
  city: 0.6,
};

export default function BoostJobScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = JOBS.find((j) => j.id === id);
  const boostedEntries = useAppStore((s) => s.boostedEntries);
  const boostJob = useAppStore((s) => s.boostJob);
  const theme = useAppStore((s) => s.theme);
  const [packageId, setPackageId] = useState('boost-7');
  const [method, setMethod] = useState(METHODS[0]);
  const [reach, setReach] = useState<BoostReach>('national');

  if (!job) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 px-6 dark:bg-slate-950">
        <Text className="text-base text-slate-500">Lowongan tidak ditemukan.</Text>
        <Button title="Kembali" onPress={() => router.back()} className="mt-4" />
      </View>
    );
  }

  const selected = BOOST_PACKAGES.find((p) => p.id === packageId) ?? BOOST_PACKAGES[1];
  const effectivePrice = Math.round((selected.price * REACH_MULTIPLIER[reach]) / 1000) * 1000;
  const alreadyBoosted = boostedEntries.some((e) => e.jobId === job.id);

  const onSubmit = () => {
    boostJob(job.id, reach);
    Alert.alert(
      alreadyBoosted ? 'Boost Diperpanjang' : 'Boost Berhasil Diaktifkan',
      `Lowongan "${job.title}" kini berstatus Unggulan selama ${selected.days} hari dengan jangkauan ${BOOST_REACH_LABELS[reach].toLowerCase()}. Pembayaran ${formatRupiah(effectivePrice)} via ${method} telah diterima.`,
      [{ text: 'Kelola Lowongan', onPress: () => router.replace('/(employer)/jobs') }],
    );
  };

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Pressable onPress={() => router.back()}>
        <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
      </Pressable>

      <View className="mt-4 flex-row items-center gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-primary/25 dark:bg-primary/15">
          <Ionicons name="rocket-outline" size={24} color={theme === 'dark' ? '#D4FF00' : '#0F172A'} />
        </View>
        <View className="flex-1">
          <Text className="text-2xl font-black text-slate-900 dark:text-white">Boost Lowongan</Text>
          <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">Tingkatkan visibilitas lowongan Anda di pencarian.</Text>
        </View>
      </View>

      <Card className="mt-5">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1">
            <Text className="font-bold text-slate-900 dark:text-white">{job.title}</Text>
            <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
              {job.company} · {job.location}
            </Text>
            <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
              {formatRupiah(job.salary)}/{job.salaryType}
            </Text>
          </View>
          {alreadyBoosted ? <Badge label="Unggulan" variant="accent" /> : null}
        </View>
      </Card>

      <Card className="mt-3">
        <Text className="font-bold text-slate-900 dark:text-white">Manfaat boost</Text>
        <View className="mt-3 gap-2">
          {BENEFITS.map((b) => (
            <View key={b} className="flex-row items-center gap-2">
              <Ionicons name="checkmark-circle" size={18} color="#65A30D" />
              <Text className="flex-1 text-sm text-slate-600 dark:text-slate-300">{b}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Text className="mb-2 mt-6 text-sm font-semibold text-slate-600 dark:text-slate-300">Jangkauan Target</Text>
      <View className="gap-3">
        {REACH_OPTIONS.map((opt) => {
          const active = reach === opt.value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => setReach(opt.value)}
              className={`flex-row items-center gap-3 rounded-2xl border bg-white p-4 dark:bg-slate-900 ${
                active ? 'border-primary-600 dark:border-primary' : 'border-slate-200 dark:border-slate-800'
              }`}>
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/25 dark:bg-primary/15">
                <Ionicons name={opt.icon} size={20} color={theme === 'dark' ? '#D4FF00' : '#0F172A'} />
              </View>
              <View className="flex-1">
                <Text className="font-bold text-slate-900 dark:text-white">{opt.label}</Text>
                <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">{opt.desc}</Text>
              </View>
              <View className={`h-6 w-6 items-center justify-center rounded-full border-2 ${active ? 'border-primary-600 dark:border-primary' : 'border-slate-300 dark:border-slate-600'}`}>
                {active ? <View className="h-3 w-3 rounded-full bg-primary-600 dark:bg-primary" /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <Text className="mb-2 mt-6 text-sm font-semibold text-slate-600 dark:text-slate-300">Pilih paket boost</Text>
      <View className="gap-3">
        {BOOST_PACKAGES.map((pkg) => {
          const active = packageId === pkg.id;
          return (
            <Pressable
              key={pkg.id}
              onPress={() => setPackageId(pkg.id)}
              className={`flex-row items-center gap-3 rounded-2xl border bg-white p-4 dark:bg-slate-900 ${
                active ? 'border-primary-600 dark:border-primary' : 'border-slate-200 dark:border-slate-800'
              }`}>
              <View
                className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
                  active ? 'border-primary-600 dark:border-primary' : 'border-slate-300 dark:border-slate-600'
                }`}>
                {active ? <View className="h-3 w-3 rounded-full bg-primary-600 dark:bg-primary" /> : null}
              </View>
              <View className="flex-1">
                <View className="flex-row items-center gap-2">
                  <Text className="text-lg font-black text-slate-900 dark:text-white">Boost {pkg.days} Hari</Text>
                  {pkg.popular ? <Badge label="Paling Populer" variant="accent" /> : null}
                </View>
                <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">Posisi teratas di hasil pencarian</Text>
              </View>
              <Text className="font-black text-slate-900 dark:text-primary">{formatRupiah(pkg.price)}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text className="mb-2 mt-6 text-sm font-semibold text-slate-600 dark:text-slate-300">Metode pembayaran</Text>
      <View className="flex-row flex-wrap gap-2">
        {METHODS.map((m) => {
          const active = method === m;
          return (
            <Pressable key={m} onPress={() => setMethod(m)} className={`rounded-full px-3.5 py-2 ${active ? 'bg-primary' : 'bg-white dark:bg-slate-900'}`}>
              <Text className={`text-sm font-bold ${active ? 'text-slate-950' : 'text-slate-600 dark:text-slate-200'}`}>{m}</Text>
            </Pressable>
          );
        })}
      </View>

      <Card className="mt-5">
        <View className="flex-row items-center justify-between">
          <Text className="font-bold text-slate-900 dark:text-white">Total Pembayaran</Text>
          <Text className="text-xl font-black text-slate-900 dark:text-primary">{formatRupiah(effectivePrice)}</Text>
        </View>
      </Card>

      <Button title={alreadyBoosted ? 'Perpanjang Boost' : 'Bayar & Aktifkan Boost'} className="mt-5" onPress={onSubmit} />
      <Text className="mt-3 text-center text-xs leading-5 text-slate-400">
        Pembayaran diproses secara aman. Boost aktif segera setelah pembayaran diterima.
      </Text>
    </ScrollView>
  );
}
