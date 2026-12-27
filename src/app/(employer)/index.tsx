import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { EMPLOYER_NOTIFICATIONS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

export default function EmployerHome() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const balance = useAppStore((s) => s.balance);
  const readNotificationIds = useAppStore((s) => s.readNotificationIds);
  const unreadCount = EMPLOYER_NOTIFICATIONS.filter((n) => n.unread && !readNotificationIds.includes(n.id)).length;
  const gigClaims = useAppStore((s) => s.gigClaims);
  const pendingProofCount = Object.values(gigClaims).filter((c) => c.status === 'submitted').length;

  return (
    <ScrollView className="flex-1 bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      <View className="flex-row items-start justify-between mb-6">
        <View>
          <Text className="text-2xl font-black text-slate-100 leading-tight">
            Selamat datang, {user?.name ?? 'Perusahaan'}
          </Text>
          <Text className="mt-0.5 text-sm text-slate-400">
            Ringkasan aktivitas perusahaan Anda
          </Text>
        </View>
        <NotificationBell count={unreadCount} onPress={() => router.push('/(employer)/notifications')} />
      </View>

      <View className="mt-4 flex-row flex-wrap gap-3">
        <Card className="flex-1 p-4 min-w-[90px]">
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Saldo
          </Text>
          <Text className="mt-0.5 text-2xl font-black text-slate-100">
            {formatRupiah(balance)}
          </Text>
        </Card>
        <Card className="flex-1 p-4 min-w-[90px]">
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Lowongan Aktif
          </Text>
          <Text className="mt-0.5 text-2xl font-black text-slate-100">3</Text>
        </Card>
        <Card className="flex-1 p-4 min-w-[90px]">
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Pelamar Baru
          </Text>
          <Text className="mt-0.5 text-2xl font-black text-slate-100">12</Text>
        </Card>
        <Card className="flex-1 p-4 min-w-[90px]">
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Perlu Verifikasi
          </Text>
          <Text className="mt-0.5 text-2xl font-black text-slate-100">
            {pendingProofCount}
          </Text>
        </Card>
      </View>

      <View className="mt-6 gap-3">
        <Pressable onPress={() => router.push('/(employer)/applicants')} className="active:opacity-60 w-full">
          <Card className="p-4">
            <View className="flex-row items-center gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
                <Ionicons name="people-outline" size={22} color="#D4FF00" />
              </View>
              <View className="flex-1 min-w-0">
                <Text className="font-bold text-slate-100 leading-tight">
                  Pelamar & Rekomendasi
                </Text>
                <Text className="mt-0.5 text-sm text-slate-400">
                  Tinjau lamaran dan freelancer yang cocok
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
            </View>
          </Card>
        </Pressable>
        <Button title="Buat Posting Baru" className="mt-3 w-full" onPress={() => router.push('/(employer)/post-job')} />
        <Button title="Buat Tugas Sampingan" variant="outline" className="mt-3 w-full" onPress={() => router.push('/(employer)/post-gig')} />
        <Button title="Kelola Posting" variant="outline" className="mt-3 w-full" onPress={() => router.push('/(employer)/jobs')} />
        <Button title="Profil & Dompet" variant="outline" className="mt-3 w-full" onPress={() => router.push('/(employer)/company-profile')} />
      </View>

      <Text className="mt-7 text-sm font-bold text-slate-300 uppercase tracking-wider mb-3">
        Aktivitas Terbaru
      </Text>
      <View className="gap-3">
        <Card className="p-4">
          <Text className="font-bold text-slate-100">3 pelamar baru untuk Mobile App Developer</Text>
          <Text className="mt-1 text-sm text-slate-400">Budi, Siti, dan Ahmad baru saja melamar.</Text>
        </Card>
        <Card className="p-4">
          <Text className="font-bold text-slate-100">8 bukti task menunggu verifikasi</Text>
          <Text className="mt-1 text-sm text-slate-400">Selesaikan verifikasi di menu Profil.</Text>
        </Card>
      </View>
    </ScrollView>
  );
}
