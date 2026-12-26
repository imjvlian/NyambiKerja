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
  const theme = useAppStore((s) => s.theme);
  return (
    <Pressable onPress={onPress} className="active:opacity-70">
      <Card>
        <View className="flex-row items-center gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/25 dark:bg-primary/15">
            <Ionicons name={icon} size={20} color={theme === 'dark' ? '#D4FF00' : '#0F172A'} />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-slate-900 dark:text-white">{label}</Text>
            <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">{hint}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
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
  const logout = useAppStore((s) => s.logout);
  const login = useAppStore((s) => s.login);
  const isOwner = user?.email.trim().toLowerCase() === OWNER_EMAIL;

  const initial = (user?.name ?? 'P').charAt(0).toUpperCase();

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <View className="items-center">
        {user?.photo ? (
          <Image source={{ uri: user.photo }} className="h-20 w-20 rounded-full" />
        ) : (
          <View className="h-20 w-20 items-center justify-center rounded-full bg-primary">
            <Text className="text-3xl font-black text-slate-950">{initial}</Text>
          </View>
        )}
        <Text className="mt-3 text-xl font-black text-slate-900 dark:text-white">{user?.name ?? 'Pengguna'}</Text>
        <Text className="text-sm text-slate-500 dark:text-slate-300">{user?.email ?? '-'}</Text>
        {user?.phone && <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">{user.phone}</Text>}
        <Text className="mt-1 text-sm font-bold text-primary-700 dark:text-primary">Pencari Kerja</Text>
      </View>

      <View className="mt-6 flex-row gap-3">
        <Pressable
          onPress={() => router.push('/(jobseeker)/wallet')}
          className="flex-1">
          <Card className="items-center">
            <Text className="text-xs uppercase text-slate-400">Saldo</Text>
            <Text className="mt-1 font-black text-slate-900 dark:text-white">{formatRupiah(balance)}</Text>
          </Card>
        </Pressable>
        <Pressable
          onPress={() => router.push('/(jobseeker)/applications')}
          className="flex-1">
          <Card className="items-center">
            <Text className="text-xs uppercase text-slate-400">Lamaran</Text>
            <Text className="mt-1 font-black text-slate-900 dark:text-white">{appliedCount}</Text>
          </Card>
        </Pressable>
        <Pressable
          onPress={() => router.push('/(jobseeker)/gigs')}
          className="flex-1">
          <Card className="items-center">
            <Text className="text-xs uppercase text-slate-400">Sampingan</Text>
            <Text className="mt-1 font-black text-slate-900 dark:text-white">{claimedCount}</Text>
          </Card>
        </Pressable>
        <Pressable
          onPress={() => router.push('/(jobseeker)/saved')}
          className="flex-1">
          <Card className="items-center">
            <Text className="text-xs uppercase text-slate-400">Tersimpan</Text>
            <Text className="mt-1 font-bold text-slate-900 dark:text-white">{savedCount}</Text>
          </Card>
        </Pressable>
      </View>

      <View className="mt-6 gap-3">
        <MenuRow label="Edit Profil & CV" hint="Data diri, kontak, keahlian" icon="create-outline" onPress={() => router.push('/(jobseeker)/edit-profile')} />

        <View className="mt-6 gap-3">
          <Text className="text-lg font-black text-slate-900 dark:text-white">Portofolio Saya</Text>
          {portfolios.length > 0 ? (
            <View className="gap-2">
              {portfolios.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => router.push({ pathname: '/(jobseeker)/portfolio/[id]', params: { id: item.id } } as any)}
                  className="active:opacity-70">
                  <Card>
                    <View className="flex-row items-center gap-3">
                      <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/25 dark:bg-primary/15">
                        <Ionicons
                          name={item.mediaKind === 'link' ? 'link-outline' : item.mediaKind === 'file' ? 'document-outline' : 'image-outline'}
                          size={20}
                          color="#D4FF00"
                        />
                      </View>
                      <View className="flex-1">
                        <Text className="font-bold text-slate-900 dark:text-white">{item.title}</Text>
                        <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">{item.description}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                    </View>
                  </Card>
                </Pressable>
              ))}
            </View>
          ) : (
            <View className="items-center py-6 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
              <Ionicons name="briefcase-outline" size={32} color="#94A3B8" />
              <Text className="mt-2 text-sm text-slate-500 dark:text-slate-400">Belum ada portofolio</Text>
            </View>
          )}
          <Pressable
            onPress={() => router.push('/(jobseeker)/portfolio/upload' as any)}
            className="active:opacity-70">
            <Card>
              <View className="flex-row items-center gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/25 dark:bg-primary/15">
                  <Ionicons name="add-outline" size={20} color="#D4FF00" />
                </View>
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">Tambah Portofolio</Text>
                  <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">Unggah hasil pekerjaan atau link</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </View>
            </Card>
          </Pressable>
        </View>

        <MenuRow label="Notifikasi" hint="Info lamaran & imbalan" icon="notifications-outline" onPress={() => router.push('/(jobseeker)/notifications')} />
        <MenuRow label="Pengaturan" hint="Tema, notifikasi, tentang aplikasi" icon="settings-outline" onPress={() => router.push('/(jobseeker)/settings')} />
        <MenuRow label="Privacy & Keamanan" hint="Ubah kata sandi & privasi akun" icon="lock-closed-outline" onPress={() => Alert.alert('Privacy & Keamanan', 'Fitur ubah kata sandi dan privasi akun akan segera hadir.')} />
        <MenuRow label="Lamaran Saya" hint="Lihat status lamaran" icon="document-text-outline" onPress={() => router.push('/(jobseeker)/applications')} />
        <MenuRow label="Dompet Saya" hint="Saldo & riwayat transaksi" icon="wallet-outline" onPress={() => router.push('/(jobseeker)/wallet')} />
      </View>

      {savedCount > 0 ? (
        <View className="mt-6 gap-3">
          <Text className="text-lg font-black text-slate-900 dark:text-white">Lowongan Tersimpan</Text>
          {savedCount > 0 ? (
            <View className="gap-2">
              {JOBS.filter((j) => savedJobIds.includes(j.id)).map((job) => (
                <Pressable
                  key={job.id}
                  onPress={() => router.push({ pathname: '/(jobseeker)/job/[id]', params: { id: job.id } })}
                  className="flex-row gap-3 p-3">
                  <Card className="flex-1 items-start">
                    <Text className="font-bold text-slate-900 dark:text-white">{job.title}</Text>
                    <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">
                      {job.company} · {job.location}
                    </Text>
                  </Card>
                  <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                </Pressable>
              ))}
            </View>
          ) : null}
          <Pressable
            onPress={() => router.push('/(jobseeker)/saved')}
            className="items-center py-2">
            <Text className="font-bold text-primary-700 dark:text-primary">Buka Semua Tersimpan</Text>
          </Pressable>
        </View>
      ) : null}

      <View className="mt-8 gap-3 border-t border-slate-200 dark:border-slate-800 pt-6">
        <Text className="text-lg font-black text-slate-900 dark:text-white">Akun</Text>
        <Button
          title="Keluar"
          variant="danger"
          className="w-full"
          onPress={logout}
        />
        {isOwner ? (
          <Button
            title="Masuk sebagai Admin"
            className="mt-3 w-full"
            onPress={() => login({ name: user?.name ?? 'Admin', email: user?.email ?? OWNER_EMAIL, role: 'admin' })}
          />
        ) : null}
      </View>
    </ScrollView>
  );
}
