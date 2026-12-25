import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

const STATS = [
  { label: 'Lowongan aktif', value: '3' },
  { label: 'Pelamar baru', value: '12' },
  { label: 'Task selesai', value: '45' },
];

export default function EmployerHome() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const balance = useAppStore((s) => s.balance);

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-900" contentContainerClassName="px-5 pb-10 pt-6">
      <View className="flex-row items-start justify-between">
        <View>
          <Text className="text-2xl font-black text-slate-900 dark:text-white">Halo, {user?.name ?? 'Perusahaan'}</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Kelola lowongan & task sampingan</Text>
        </View>
        <ThemeToggle />
      </View>

      <View className="mt-5 flex-row gap-3">
        {STATS.map((s) => (
          <Card key={s.label} className="flex-1 items-center">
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
        <Button title="Top up" className="px-4" onPress={() => router.push('/(employer)/wallet')} />
      </Card>

      <View className="mt-6 gap-3">
        <Button title="Buat lowongan baru" onPress={() => router.push('/(employer)/post-job')} />
        <Button title="Buat task sampingan" variant="outline" onPress={() => router.push('/(employer)/post-gig')} />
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
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Selesaikan di tab Verifikasi agar saldo pencari cair.</Text>
        </Card>
      </View>
    </ScrollView>
  );
}
