import { withdrawalQueue } from '@/utils/withdrawals';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { useBoosts, useJobs } from '@/hooks/useEmployer';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

const STATS: { label: string; value: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Total Pengguna', value: '', icon: 'people-outline' },
  { label: 'Lowongan Aktif', value: '', icon: 'briefcase-outline' },
  { label: 'Penarikan Menunggu', value: '', icon: 'cash-outline' },
  { label: 'Total Boost simulasi', value: '', icon: 'rocket-outline' },
];

function MenuCard({
  icon,
  title,
  hint,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  hint: string;
  onPress: () => void;
}) {
  const theme = useAppStore((s) => s.theme);
  return (
    <Pressable onPress={onPress} className="active:opacity-70">
      <Card>
        <View className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-xl bg-primary/25 dark:bg-primary/15">
            <Ionicons name={icon} size={22} color={theme === 'dark' ? '#D4FF00' : '#0F172A'} />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-slate-900 dark:text-white">{title}</Text>
            <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">{hint}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </View>
      </Card>
    </Pressable>
  );
}

export default function AdminHome() {
  const router = useRouter();
  const pending = useAppStore(s => (s.withdrawalRequests ?? withdrawalQueue(s.wallets)).filter(item => item.status === 'pending').length);
  const user = useAppStore((s) => s.user);
  const theme = useAppStore((s) => s.theme);
  const dashboard = useAppStore(s => s.dashboard);
  const stats = STATS.map((item,index) => ({ ...item, value: [
    dashboard?.accounts.toString(), dashboard?.items.filter(row => row.kind === 'job' && row.active).length.toString(),
    String(pending), dashboard ? formatRupiah(dashboard.boosts) : undefined,
  ][index] ?? '—' }));
  const boostedEntries = useBoosts();
  const boostedJobs = useJobs().filter((j) => boostedEntries.some((e) => e.jobId === j.id));

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Selamat datang, {user?.name ?? 'Admin'}</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Panel kontrol pemilik aplikasi. Pantau dan kelola seluruh aktivitas platform.
      </Text>

      <View className="mt-5 flex-row flex-wrap gap-3">
        {stats.map((s) => (
          <Card key={s.label} className="w-[48%] flex-1 items-center py-5">
            <View className="mb-2 h-10 w-10 items-center justify-center rounded-xl bg-primary/25 dark:bg-primary/15">
              <Ionicons name={s.icon} size={20} color={theme === 'dark' ? '#D4FF00' : '#0F172A'} />
            </View>
            <Text className="text-center text-xl font-black text-slate-900 dark:text-primary">{s.value || pending.toString()}</Text>
            <Text className="mt-1 text-center text-xs text-slate-500 dark:text-slate-300">{s.label}</Text>
          </Card>
        ))}
      </View>

      <Text className="mb-3 mt-7 text-lg font-black text-slate-900 dark:text-white">Kontrol Operasional</Text>
      <View className="gap-3">
        <MenuCard icon="shield-checkmark-outline" title="Moderasi Konten" hint="Tinjau laporan serta blokir lowongan atau tugas" onPress={() => router.push('/(admin)/moderation')} />
        <MenuCard icon="cash-outline" title="Persetujuan Penarikan" hint="Setujui atau tolak pengajuan penarikan saldo" onPress={() => router.push('/(admin)/withdrawals')} />
        <MenuCard icon="rocket-outline" title="Boost Freelancer" hint="Atur harga dan pantau penjualan paket" onPress={() => router.push('/admin-boost')} />
        <MenuCard icon="settings-outline" title="Pengaturan Aplikasi" hint="Simulasi pengaturan lokal" onPress={() => router.push('/(admin)/settings')} />
      </View>

      <Text className="mb-3 mt-7 text-lg font-black text-slate-900 dark:text-white">Lowongan Ter-Boost</Text>
      {boostedJobs.length > 0 ? (
        <View className="gap-3">
          {boostedJobs.map((job) => (
            <Card key={job.id}>
              <View className="flex-row items-center justify-between gap-3">
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{job.title}</Text>
                  <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">
                    {job.company} · {formatRupiah(job.salary)}/{job.salaryType}
                  </Text>
                </View>
                <Badge label="Unggulan" variant="accent" />
              </View>
            </Card>
          ))}
        </View>
      ) : (
        <Card>
          <Text className="text-sm text-slate-500 dark:text-slate-300">
            Belum ada lowongan yang diboost pada sesi ini. Boost yang dibeli pemberi kerja akan tampil di sini.
          </Text>
        </Card>
      )}
    </ScrollView>
  );
}
