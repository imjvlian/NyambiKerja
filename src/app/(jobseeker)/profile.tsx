import { Alert, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { JOBS } from '@/data/mock';
import { OWNER_EMAIL } from '@/constants/owner';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

function MenuRow({
  label,
  hint,
  icon,
  onPress,
}: {
  label: string;
  hint: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} className="active:opacity-60 w-full">
      <Card className="p-4">
        <View className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 dark:bg-primary/5">
            <Ionicons name={icon} size={22} color="#D4FF00" />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-slate-900 dark:text-white">{label}</Text>
            <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{hint}</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
        </View>
      </Card>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const balance = useAppStore((s) => s.balance);
  const appliedCount = useAppStore((s) => s.appliedJobIds.length);
  const claimedCount = useAppStore((s) => s.claimedGigIds.length);
  const savedJobIds = useAppStore((s) => s.savedJobIds);
  const savedCount = savedJobIds.length;
  const portfolios = useAppStore((s) => s.portfolios);
  const skills = useAppStore((s) => s.skills);
  const logout = useAppStore((s) => s.logout);
  const login = useAppStore((s) => s.login);
  const isOwner = user?.email.trim().toLowerCase() === OWNER_EMAIL;

  const initial = (user?.name ?? 'P').charAt(0).toUpperCase();

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      {/* ============ HEADER ============ */}
      <View className="items-center mb-6">
        {user?.photo ? (
          <Image source={{ uri: user.photo }} className="h-32 w-32 rounded-full border-4 border-white dark:border-slate-800 shadow-lg" />
        ) : (
          <View className="h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-primary to-emerald-500 shadow-lg border-4 border-white dark:border-slate-800">
            <Text className="text-5xl font-black text-slate-950">{initial}</Text>
          </View>
        )}
        <Text className="mt-4 text-3xl font-black text-slate-900 dark:text-white">{user?.name ?? 'Pengguna'}</Text>
        <View className="flex-row items-center justify-center gap-2 mt-2">
          <View className="h-2 w-2 rounded-full bg-emerald-400" />
          <Text className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Tersedia</Text>
        </View>
        <Text className="mt-1 text-sm text-slate-500 dark:text-slate-400">{user?.email ?? '-'}</Text>
        {user?.phone && <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{user.phone}</Text>}
        <View className="mt-3 text-xs font-black text-primary-700 dark:text-primary uppercase tracking-wider">
          Pencari Kerja
        </View>
        {skills.length > 0 && (
          <View className="mt-4 flex-wrap gap-2">
            {skills.slice(0, 5).map((skill, i) => (
              <Pressable key={i} className="px-3 py-1.5 rounded-full bg-primary/50 dark:bg-primary/20 border border-primary/30 dark:border-primary/20">
                <Text className="text-xs font-bold text-primary-700 dark:text-primary capitalize">{skill}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* ============ QUICK STATS ============ */}
      <View className="mt-10 flex-row gap-3">
        <Pressable onPress={() => router.push('/(jobseeker)/wallet')} className="flex-1">
          <Card className="items-center p-4">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-primary/100 mb-2">
              <Ionicons name="wallet-outline" size={22} color="#0F172A" />
            </View>
            <Text className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">Saldo</Text>
            <Text className="mt-1 text-xl font-black text-slate-900 dark:text-white">{formatRupiah(balance)}</Text>
          </Card>
        </Pressable>
        <Pressable onPress={() => router.push('/(jobseeker)/applications')} className="flex-1">
          <Card className="items-center p-4">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/100 mb-2">
              <Ionicons name="document-text-outline" size={22} color="#0F172A" />
            </View>
            <Text className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">Lamaran</Text>
            <Text className="mt-1 text-xl font-black text-slate-900 dark:text-white">{appliedCount}</Text>
          </Card>
        </Pressable>
        <Pressable onPress={() => router.push('/(jobseeker)/gigs')} className="flex-1">
          <Card className="items-center p-4">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/100 mb-2">
              <Ionicons name="briefcase-outline" size={22} color="#0F172A" />
            </View>
            <Text className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">Sampingan</Text>
            <Text className="mt-1 text-xl font-black text-slate-900 dark:text-white">{claimedCount}</Text>
          </Card>
        </Pressable>
        <Pressable onPress={() => router.push('/(jobseeker)/saved')} className="flex-1">
          <Card className="items-center p-4">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/100 mb-2">
              <Ionicons name="bookmark-outline" size={22} color="#0F172A" />
            </View>
            <Text className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">Tersimpan</Text>
            <Text className="mt-1 text-xl font-black text-slate-900 dark:text-white">{savedCount}</Text>
          </Card>
        </Pressable>
      </View>

      {/* ============ PORTOFOLIO (di atas Edit CV) ============ */}
      <View className="mt-8 gap-4">
        <View className="gap-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-xl font-black text-slate-900 dark:text-white">Portofolio Saya</Text>
            <Button title="Tambah" variant="outline" className="px-3 py-2 text-sm" onPress={() => router.push('/(jobseeker)/portfolio/upload' as any)} />
          </View>
          {portfolios.length > 0 ? (
            <View className="flex-row gap-3">
              {portfolios.map((item) => (
                <Pressable key={item.id} onPress={() => router.push({ pathname: '/(jobseeker)/portfolio/[id]', params: { id: item.id } } as any)} className="flex-1 aspect-[1] overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-slate-800 h-full p-4">
                    <View className="items-center gap-2">
                      <Ionicons name={item.mediaKind === 'link' ? 'link-outline' : item.mediaKind === 'file' ? 'document-outline' : 'image-outline'} size={40} color="#D4FF00" />
                    </View>
                    <Text className="mt-4 text-center text-sm font-bold text-slate-900 dark:text-white line-clamp-2 px-2">{item.title}</Text>
                    <Text className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400 line-clamp-1 px-2">{item.description}</Text>
                  </View>
                </Pressable>
              ))}
              <Pressable onPress={() => router.push('/(jobseeker)/portfolio/upload' as any)} className="flex-1 aspect-[1] rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center gap-2">
                <Ionicons name="add-outline" size={28} color="#D4FF00" />
                <Text className="text-xs font-bold text-slate-500 dark:text-slate-400">Tambah</Text>
              </Pressable>
            </View>
          ) : (
            <View className="items-center py-10 bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 shadow-sm">
              <Ionicons name="briefcase-outline" size={48} color="#94A3B8" />
              <Text className="mt-4 text-lg font-black text-slate-900 dark:text-white">Belum ada portofolio</Text>
              <Text className="mt-1 text-sm text-slate-500 dark:text-slate-400 text-center px-6">Tunjukkan hasil kerja Anda agar pemberi kerja dapat memberi tawaran.</Text>
              <Button title="Tambah Portofolio Pertama" className="mt-6 w-4/5" onPress={() => router.push('/(jobseeker)/portfolio/upload' as any)} />
            </View>
          )}
        </View>

        {/* Edit Profil & CV (di bawah Portofolio) */}
        <MenuRow label="Edit Profil & CV" hint="Data diri, kontak, keahlian & pengalaman" icon="create-outline" onPress={() => router.push('/(jobseeker)/edit-profile')} />
      </View>

      {/* ============ MENU ============ */}
      <View className="mt-8 gap-4">
        <MenuRow label="Notifikasi" hint="Info lamaran & imbalan" icon="notifications-outline" onPress={() => router.push('/(jobseeker)/notifications')} />
        <MenuRow label="Pengaturan" hint="Tema, notifikasi, tentang aplikasi" icon="settings-outline" onPress={() => router.push('/(jobseeker)/settings')} />
        <MenuRow label="Privacy & Keamanan" hint="Ubah kata sandi & privasi akun" icon="lock-closed-outline" onPress={() => Alert.alert('Privacy & Keamanan', 'Fitur ubah kata sandi dan privasi akun akan segera hadir.')} />
        <MenuRow label="Lamaran Saya" hint="Lihat status lamaran" icon="document-text-outline" onPress={() => router.push('/(jobseeker)/applications')} />
        <MenuRow label="Dompet Saya" hint="Saldo & riwayat transaksi" icon="wallet-outline" onPress={() => router.push('/(jobseeker)/wallet')} />
      </View>

      {/* ============ SAVED JOBS ============ */}
      {savedCount > 0 ? (
        <View className="mt-8 gap-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-xl font-black text-slate-900 dark:text-white">Lowongan Tersimpan</Text>
            <Pressable onPress={() => router.push('/(jobseeker)/saved')} className="text-sm font-bold text-primary-700 dark:text-primary uppercase tracking-wider">Lihat Semua</Pressable>
          </View>
          <View className="gap-3">
            {JOBS.filter((j) => savedJobIds.includes(j.id)).slice(0, 3).map((job) => (
              <Pressable key={job.id} onPress={() => router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } })} className="flex-row items-center gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <View className="h-12 w-12 items-center justify-center rounded-xl bg-primary/100 flex-shrink-0">
                  <Ionicons name="briefcase-outline" size={20} color="#0F172A" />
                </View>
                <View className="flex-1 min-w-0">
                  <Text className="font-bold text-slate-900 dark:text-white text-sm line-clamp-1">{job.title}</Text>
                  <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{job.company}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {/* ============ AKUN ============ */}
      <View className="mt-8 gap-4 border-t border-slate-200 dark:border-slate-800 pt-8">
        <Text className="text-xl font-black text-slate-900 dark:text-white">Akun</Text>
        <Button title="Keluar" variant="danger" className="w-full" onPress={logout} />
        {isOwner ? (
          <Button title="Masuk sebagai Admin" className="mt-3 w-full" onPress={() => login({ name: user?.name ?? 'Admin', email: user?.email ?? OWNER_EMAIL, role: 'admin' })} />
        ) : null}
      </View>
    </ScrollView>
  );
}
