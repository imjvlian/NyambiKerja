import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { EMPLOYER_NOTIFICATIONS, JOBS } from '@/data/mock';
import { BOOST_REACH_LABELS } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

const STATS: { label: string; value: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Lowongan Aktif', value: '3', icon: 'briefcase-outline' },
  { label: 'Pelamar Baru', value: '12', icon: 'people-outline' },
  { label: 'Tugas Selesai', value: '45', icon: 'checkmark-circle-outline' },
];

export default function EmployerHome() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const balance = useAppStore((s) => s.balance);
  const theme = useAppStore((s) => s.theme);
  const readNotificationIds = useAppStore((s) => s.readNotificationIds);
  const unreadCount = EMPLOYER_NOTIFICATIONS.filter((n) => n.unread && !readNotificationIds.includes(n.id)).length;
  const boostedEntries = useAppStore((s) => s.boostedEntries);
  const boostedJobs = JOBS.filter((j) => boostedEntries.some((e) => e.jobId === j.id));
  const gigClaims = useAppStore((s) => s.gigClaims);
  const pendingProofCount = Object.values(gigClaims).filter((c) => c.status === 'submitted').length;

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <View className="flex-row items-start justify-between">
        <View>
          <Text className="text-2xl font-black text-slate-900 dark:text-white">Selamat datang, {user?.name ?? 'Perusahaan'}</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Kelola lowongan & pekerjaan sampingan</Text>
        </View>
        <NotificationBell count={unreadCount} onPress={() => router.push('/(employer)/notifications')} />
      </View>

      <View className="mt-5 flex-row gap-3">
        {STATS.map((s) => (
          <Card key={s.label} className="flex-1 items-center">
            <View className="mb-2 h-9 w-9 items-center justify-center rounded-lg bg-primary/25 dark:bg-primary/15">
              <Ionicons name={s.icon} size={18} color={theme === 'dark' ? '#D4FF00' : '#0F172A'} />
            </View>
            <Text className="text-2xl font-black text-slate-900 dark:text-primary">{s.value}</Text>
            <Text className="mt-1 text-center text-xs text-slate-500 dark:text-slate-300">{s.label}</Text>
          </Card>
        ))}
      </View>

      <Card className="mt-4 flex-row items-center justify-between">
        <View>
          <Text className="text-xs font-semibold uppercase text-slate-400">Saldo perusahaan</Text>
          <Text className="mt-1 text-xl font-black text-slate-900 dark:text-white">{formatRupiah(balance)}</Text>
        </View>
        <Button title="Isi saldo" className="px-4" onPress={() => router.push('/(employer)/wallet')} />
      </Card>

      {boostedJobs.length > 0 ? (
        <>
          <Text className="mb-3 mt-7 text-lg font-black text-slate-900 dark:text-white">Boost Aktif</Text>
          <View className="gap-3">
            {boostedJobs.map((job) => (
              <Card key={job.id}>
                <View className="flex-row items-center gap-3">
                  <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/25 dark:bg-primary/15">
                    <Ionicons name="rocket-outline" size={20} color={theme === 'dark' ? '#D4FF00' : '#0F172A'} />
                  </View>
                  <View className="flex-1">
                    <Text className="font-bold text-slate-900 dark:text-white">{job.title}</Text>
                    <Text className="text-sm text-slate-500 dark:text-slate-300">
                      {job.company} · {BOOST_REACH_LABELS[boostedEntries.find((e) => e.jobId === job.id)?.reach ?? 'national']}
                    </Text>
                  </View>
                  <Badge label="Unggulan" variant="accent" />
                </View>
              </Card>
            ))}
          </View>
        </>
      ) : null}

      <View className="mt-6 gap-3">
        <Pressable onPress={() => router.push('/(employer)/proofs')} className="active:opacity-70">
          <Card>
            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/25 dark:bg-primary/15">
                <Ionicons name="receipt-outline" size={20} color={theme === 'dark' ? '#D4FF00' : '#0F172A'} />
              </View>
              <View className="flex-1">
                <Text className="font-bold text-slate-900 dark:text-white">Verifikasi Bukti Tugas</Text>
                <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">
                  {pendingProofCount > 0 ? `${pendingProofCount} bukti menunggu verifikasi` : 'Tidak ada bukti yang menunggu'}
                </Text>
              </View>
              {pendingProofCount > 0 ? <Badge label={`${pendingProofCount}`} variant="warning" /> : null}
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            </View>
          </Card>
        </Pressable>
        <Button title="Buat lowongan baru" onPress={() => router.push('/(employer)/post-job')} />
        <Button title="Buat Tugas Sampingan" variant="outline" onPress={() => router.push('/(employer)/post-gig')} />
        <Button title="Kelola lowongan saya" variant="outline" onPress={() => router.push('/(employer)/jobs')} />
        <Button title="Profil perusahaan & pengaturan" variant="outline" onPress={() => router.push('/(employer)/company-profile')} />
      </View>

      <Text className="mb-3 mt-7 text-lg font-black text-slate-900 dark:text-white">Aktivitas terbaru</Text>
      <View className="gap-3">
        <Card>
          <Text className="font-bold text-slate-900 dark:text-white">3 pelamar baru untuk Mobile App Developer</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Budi, Siti, dan Ahmad baru saja melamar.</Text>
        </Card>
        <Card>
          <Text className="font-bold text-slate-900 dark:text-white">8 bukti task menunggu verifikasi</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Selesaikan verifikasi agar imbalan pencari dapat dicairkan.</Text>
        </Card>
      </View>
    </ScrollView>
  );
}
