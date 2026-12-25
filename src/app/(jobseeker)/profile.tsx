import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

function MenuRow({ label, hint, onPress }: { label: string; hint: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className="active:opacity-70">
      <Card>
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="font-bold text-slate-900 dark:text-white">{label}</Text>
            <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">{hint}</Text>
          </View>
          <Text className="text-xl text-slate-300">›</Text>
        </View>
      </Card>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const theme = useAppStore((s) => s.theme);
  const balance = useAppStore((s) => s.balance);
  const appliedCount = useAppStore((s) => s.appliedJobIds.length);
  const claimedCount = useAppStore((s) => s.claimedGigIds.length);
  const logout = useAppStore((s) => s.logout);

  const initial = (user?.name ?? 'P').charAt(0).toUpperCase();

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-900" contentContainerClassName="px-5 pb-10 pt-6">
      <View className="items-center">
        <View className="h-20 w-20 items-center justify-center rounded-full bg-primary">
          <Text className="text-3xl font-black text-slate-950">{initial}</Text>
        </View>
        <Text className="mt-3 text-xl font-black text-slate-900 dark:text-white">{user?.name ?? 'Pengguna'}</Text>
        <Text className="text-sm text-slate-500 dark:text-slate-300">{user?.email ?? '-'}</Text>
        <Text className="mt-1 text-sm font-bold text-primary-700 dark:text-primary">Pencari Kerja</Text>
      </View>

      <View className="mt-6 flex-row gap-3">
        <Card className="flex-1 items-center">
          <Text className="text-xs uppercase text-slate-400">Saldo</Text>
          <Text className="mt-1 font-black text-slate-900 dark:text-white">{formatRupiah(balance)}</Text>
        </Card>
        <Card className="flex-1 items-center">
          <Text className="text-xs uppercase text-slate-400">Lamaran</Text>
          <Text className="mt-1 font-black text-slate-900 dark:text-white">{appliedCount}</Text>
        </Card>
        <Card className="flex-1 items-center">
          <Text className="text-xs uppercase text-slate-400">Sampingan</Text>
          <Text className="mt-1 font-black text-slate-900 dark:text-white">{claimedCount}</Text>
        </Card>
      </View>

      <View className="mt-6 gap-3">
        <MenuRow label="Edit profil & CV" hint="Data diri, kontak, keahlian" onPress={() => router.push('/(jobseeker)/edit-profile')} />
        <MenuRow label="Notifikasi" hint="Info lamaran & reward" onPress={() => router.push('/(jobseeker)/notifications')} />
        <MenuRow label="Pengaturan" hint="Tema, notifikasi, tentang aplikasi" onPress={() => router.push('/(jobseeker)/settings')} />
        <MenuRow label="Lamaran saya" hint="Lihat status lamaran" onPress={() => router.push('/(jobseeker)/applications')} />
        <MenuRow label="Dompet saya" hint="Saldo & riwayat transaksi" onPress={() => router.push('/(jobseeker)/wallet')} />
        <Card>
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="font-bold text-slate-900 dark:text-white">Tema aplikasi</Text>
              <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">Saat ini: {theme === 'dark' ? 'Gelap' : 'Terang'}</Text>
            </View>
            <ThemeToggle />
          </View>
        </Card>
      </View>

      <Button
        title="Edit profil (demo)"
        variant="outline"
        className="mt-6"
        onPress={() => Alert.alert('Profil (demo)', 'Edit profil & upload CV akan aktif di tahap Supabase.')}
      />
      <Button
        title="Keluar"
        variant="danger"
        className="mt-3"
        onPress={logout}
      />
    </ScrollView>
  );
}
