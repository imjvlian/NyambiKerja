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
  const readNotificationIds = useAppStore((s) => s.readNotificationIds);
  const unreadCount = EMPLOYER_NOTIFICATIONS.filter((n) => n.unread && !readNotificationIds.includes(n.id)).length;
  const boostedEntries = useAppStore((s) => s.boostedEntries);
  const boostedJobs = JOBS.filter((j) => boostedEntries.some((e) => e.jobId === j.id));
  const gigClaims = useAppStore((s) => s.gigClaims);
  const pendingProofCount = Object.values(gigClaims).filter((c) => c.status === 'submitted').length;

  return (
    <ScrollView className="flex-1 bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      <View className="flex-row items-start justify-between mb-6">
        <View>
          <Text className="text-2xl font-black text-slate-100">Selamat datang, {user?.name ?? 'Perusahaan'}</Text>
          <Text className="mt-1 text-sm text-slate-400">Kelola lowongan & pekerjaan sampingan</Text>
        </View>
        <NotificationBell count={unreadCount} onPress={() => router.push('/(employer)/notifications')} />
      </View>

      <View className="mt-4 flex-row gap-3">
        {STATS.map((s) => (
          <Card key={s.label} className="flex-1 items-center p-4">
            <View className="mb-2 h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
              <Ionicons name={s.icon} size={20} color="#D4FF00" />
            </View>
            <Text className="text-2xl font-black text-slate-100">{s.value}</Text>
            <Text className="mt-1 text-center text-xs text-slate-400">{s.label}</Text>
          </Card>
        ))}
      </View>

      <Card className="mt-6 flex-row items-center justify-between p-5">
        <View>
          <Text className="text-xs font-semibold uppercase text-slate-400">Saldo perusahaan</Text>
          <Text className="mt-1 text-2xl font-black text-slate-100">{formatRupiah(balance)}</Text>
        </View>
        <Button title="Kelola Dompet" variant="outline" className="px-4 border-red-500 text-red-500 dark:text-red-400" onPress={() => router.push('/(employer)/company-profile')} />
      </Card>

      {boostedJobs.length > 0 ? (
        <>
          <Text className="mb-3 mt-7 text-lg font-black text-slate-100">Boost Aktif</Text>
          <View className="gap-3">
            {boostedJobs.map((job) => (
              <Card key={job.id} className="p-4">
                <View className="flex-row items-center gap-3">
                  <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
                    <Ionicons name="rocket-outline" size={20} color="#D4FF00" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-bold text-slate-100">{job.title}</Text>
                    <Text className="text-sm text-slate-400">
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
        <Pressable onPress={() => router.push('/(employer)/freelancers' as any)} className="active:opacity-60 w-full">
          <Card className="p-4">
            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
                <Ionicons name="person-outline" size={20} color="#D4FF00" />
              </View>
              <View className="flex-1">
                <Text className="font-bold text-slate-100">Temukan Freelancer</Text>
                <Text className="mt-0.5 text-sm text-slate-400">Cari talenta tersedia untuk proyek Anda</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            </View>
          </Card>
        </Pressable>
        <Button title="Buat lowongan baru" className="w-full" onPress={() => router.push('/(employer)/post-job')} />
        <Button title="Buat Tugas Sampingan" variant="outline" className="w-full" onPress={() => router.push('/(employer)/post-gig')} />
        <Button title="Kelola lowongan saya" variant="outline" className="w-full" onPress={() => router.push('/(employer)/jobs')} />
        <Button title="Profil & Dompet Perusahaan" variant="outline" className="w-full" onPress={() => router.push('/(employer)/company-profile')} />
      </View>

      <Text className="mb-3 mt-7 text-lg font-black text-slate-100">Verifikasi Bukti Tugas</Text>
      <Pressable onPress={() => router.push('/(employer)/proofs' as any)} className="active:opacity-60 w-full">
        <Card className="p-4">
          <View className="flex-row items-center gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
              <Ionicons name="receipt-outline" size={20} color="#D4FF00" />
            </View>
            <View className="flex-1">
              <Text className="font-bold text-slate-100">Verifikasi Bukti Tugas</Text>
              <Text className="mt-0.5 text-sm text-slate-400">
                {pendingProofCount > 0 ? `${pendingProofCount} bukti menunggu verifikasi` : 'Tidak ada bukti yang menunggu'}
              </Text>
            </View>
            {pendingProofCount > 0 ? <Badge label={`${pendingProofCount}`} variant="warning" /> : null}
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </View>
        </Card>
      </Pressable>

      <Text className="mb-3 mt-7 text-lg font-black text-slate-100">Aktivitas terbaru</Text>
      <View className="gap-3">
        <Card className="p-4">
          <Text className="font-bold text-slate-100">3 pelamar baru untuk Mobile App Developer</Text>
          <Text className="mt-1 text-sm text-slate-400">Budi, Siti, dan Ahmad baru saja melamar.</Text>
        </Card>
        <Card className="p-4">
          <Text className="font-bold text-slate-100">8 bukti task menunggu verifikasi</Text>
          <Text className="mt-1 text-sm text-slate-400">Selesaikan verifikasi agar imbalan pencari dapat dicairkan.</Text>
        </Card>
      </View>
    </ScrollView>
  );
}
