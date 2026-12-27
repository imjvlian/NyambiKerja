import { Alert, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StarRating } from '@/components/ui/StarRating';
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
          <View className="h-11 w-11 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
            <Ionicons name={icon} size={22} color="#D4FF00" />
          </View>
          <View className="flex-1 min-w-0">
            <Text className="font-bold text-slate-100 leading-tight">{label}</Text>
            <Text className="mt-0.5 text-sm text-slate-400">{hint}</Text>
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
  const ratings = useAppStore((s) => s.ratings);

  const initial = (user?.name ?? 'P').charAt(0).toUpperCase();

  // Rating dari data asli (tidak dummy)
  const userRatings = ratings.filter(
    (r) => r.targetKind === 'worker' && r.targetKey === user?.name,
  );
  const avgRating =
    userRatings.length > 0
      ? userRatings.reduce((sum, r) => sum + r.stars, 0) / userRatings.length
      : 0;

  // Profil lengkap berdasarkan data yang tersedia (tidak dummy)
  const completionItems = [
    { label: 'Nama', filled: !!user?.name?.trim(), key: 'name' },
    { label: 'Email', filled: !!user?.email?.trim(), key: 'email' },
    { label: 'Nomor HP', filled: !!user?.phone?.trim(), key: 'phone' },
    { label: 'Keahlian', filled: skills.length > 0, key: 'skills' },
    { label: 'Foto profil', filled: !!user?.photo?.trim(), key: 'photo' },
  ];
  const completionPercent = Math.round(
    (completionItems.filter((f) => f.filled).length / completionItems.length) * 100,
  );

  // Verifikasi KTP: belum ada backend support, default belum terverifikasi
  const isVerified = false;

  const handleVerifyKTP = () => {
    Alert.alert(
      'Verifikasi KTP',
      'Fitur verifikasi KTP memerlukan dukungan backend. Data KTP tidak disimpan di perangkat.',
      [{ text: 'OK' }],
    );
  };

  const handleHelpCenter = () => {
    Alert.alert(
      'Pusat Bantuan',
      'Fitur Pusat Bantuan memerlukan dukungan backend.',
      [{ text: 'OK' }],
    );
  };

  const handlePrivacy = () => {
    Alert.alert(
      'Privasi & Keamanan',
      'Fitur privasi & keamanan (termasuk hapus akun) memerlukan dukungan backend.',
      [{ text: 'OK' }],
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Hapus Akun',
      'Apakah Anda yakin ingin menghapus akun ini? Tindakan ini tidak dapat dibatalkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Backend diperlukan',
              'Fitur hapus akun memerlukan dukungan backend. Silakan hubungi administrator.',
              [{ text: 'OK' }],
            );
          },
        },
      ],
    );
  };

  return (
    <ScrollView className="flex-1 bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      {/* ============ HEADER ============ */}
      <View className="flex-row items-start gap-4 mb-6">
        {user?.photo ? (
          <Image
            source={{ uri: user.photo }}
            className="h-24 w-24 rounded-full border-2 border-slate-700"
          />
        ) : (
          <View className="h-24 w-24 items-center justify-center rounded-full bg-primary border-2 border-slate-700">
            <Text className="text-5xl font-black text-slate-950">{initial}</Text>
          </View>
        )}
        <View className="flex-1 min-w-0">
          <Text className="text-2xl font-black text-slate-100 leading-tight">
            {user?.name ?? 'Pengguna'}
          </Text>
          <Text className="mt-0.5 text-sm text-slate-400">
            {user?.email ?? '-'}
          </Text>
          <View className="mt-2 flex-row items-center gap-1.5">
            <View className="h-2 w-2 rounded-full bg-primary" />
            <Text className="text-xs font-bold text-primary uppercase tracking-wider">
              Tersedia
            </Text>
          </View>
        </View>
      </View>

      {/* ============ SKILLS ============ */}
      <View className="mb-6">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-sm font-bold text-slate-300 uppercase tracking-wider">
            Keahlian
          </Text>
        </View>
        {skills.length > 0 ? (
          <View className="flex-row flex-wrap gap-2">
            {skills.map((skill, i) => (
              <Pressable
                key={i}
                className="px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20"
              >
                <Text className="text-xs font-bold text-primary capitalize">
                  {skill}
                </Text>
              </Pressable>
            ))}
            <Pressable
              onPress={() => router.push('/(jobseeker)/edit-profile')}
              className="h-9 min-w-[44px] items-center justify-center rounded-full border-2 border-dashed border-primary/50 px-2.5"
            >
              <Text className="text-xs font-bold text-primary">+</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => router.push('/(jobseeker)/edit-profile')}
            className="h-9 min-w-[44px] items-center justify-center rounded-full border-2 border-dashed border-primary/50 px-2.5"
          >
            <Text className="text-xs font-bold text-primary">+ Tambah</Text>
          </Pressable>
        )}
      </View>

      {/* ============ VERIFIKASI & RATING ============ */}
      <View className="flex-row items-center justify-between mb-6">
        <View className="flex-row items-center gap-2">
          {isVerified ? (
            <Pressable
              onPress={handleVerifyKTP}
              className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 border border-emerald-500/20"
            >
              <Text className="text-emerald-400">Terverifikasi</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={handleVerifyKTP}
              className="px-2 py-0.5 rounded-full text-xs font-bold bg-yellow-500/10 border border-yellow-500/20"
            >
              <Text className="text-yellow-400">Belum terverifikasi</Text>
            </Pressable>
          )}
        </View>
        {userRatings.length > 0 ? (
          <View className="flex-row items-center gap-1">
            <StarRating value={avgRating} size={14} showValue />
            <Text className="text-xs text-slate-400">
              ({userRatings.length} ulasan)
            </Text>
          </View>
        ) : (
          <Text className="text-xs text-slate-500">Belum ada ulasan</Text>
        )}
      </View>

      {/* ============ SALDO ============ */}
      <Pressable onPress={() => router.push('/(jobseeker)/wallet')} className="mb-6 w-full">
        <Card className="flex-row items-center justify-between p-5">
          <View className="flex-row items-center gap-3">
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
              <Ionicons name="wallet-outline" size={24} color="#D4FF00" />
            </View>
            <View className="flex-1 min-w-0">
              <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Saldo Anda
              </Text>
              <Text className="mt-0.5 text-2xl font-black text-slate-100 text-nowrap">
                {formatRupiah(balance)}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </Card>
      </Pressable>

      {/* ============ QUICK STATS ============ */}
      <View className="mb-6 flex-row gap-3">
        <Pressable onPress={() => router.push('/(jobseeker)/applications')} className="flex-1">
          <Card className="items-center p-4">
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 mb-2">
              <Ionicons name="document-text-outline" size={24} color="#D4FF00" />
            </View>
            <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center">
              Lamaran
            </Text>
            <Text className="mt-1 text-xl font-black text-slate-100">{appliedCount}</Text>
          </Card>
        </Pressable>
        <Pressable onPress={() => router.push('/(jobseeker)/gigs')} className="flex-1">
          <Card className="items-center p-4">
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20 mb-2">
              <Ionicons name="briefcase-outline" size={24} color="#D4FF00" />
            </View>
            <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center">
              Sampingan
            </Text>
            <Text className="mt-1 text-xl font-black text-slate-100">{claimedCount}</Text>
          </Card>
        </Pressable>
        <Pressable onPress={() => router.push('/(jobseeker)/saved')} className="flex-1">
          <Card className="items-center p-4">
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20 mb-2">
              <Ionicons name="bookmark-outline" size={24} color="#D4FF00" />
            </View>
            <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center">
              Tersimpan
            </Text>
            <Text className="mt-1 text-xl font-black text-slate-100">{savedCount}</Text>
          </Card>
        </Pressable>
      </View>

      {/* ============ LENGKAPI PROFIL ANDA ============ */}
      <Card className="mb-6 p-5">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-sm font-bold text-slate-300 uppercase tracking-wider">
            Lengkapi profil Anda
          </Text>
          <Text className="text-xs font-bold text-primary">{completionPercent}%</Text>
        </View>
        <View className="h-1.5 w-full rounded-full bg-slate-800 mb-4 overflow-hidden">
          <View
            className="h-full rounded-full bg-primary"
            style={{ width: `${completionPercent}%` }}
          />
        </View>
        <View className="space-y-3">
          {completionItems.map((item) => (
            <Pressable
              key={item.key}
              onPress={() => router.push('/(jobseeker)/edit-profile')}
              className="flex-row items-center justify-between w-full active:opacity-60"
            >
              <View className="flex-row items-center gap-2">
                <View
                  className={`h-1.5 w-1.5 rounded-full ${item.filled ? 'bg-primary' : 'bg-slate-700'}`}
                />
                <Text className="text-sm text-slate-300">{item.label}</Text>
              </View>
              <Text className={`text-xs font-bold ${item.filled ? 'text-primary' : 'text-slate-500'}`}>
                {item.filled ? 'Terisi' : 'Lengkapi ›'}
              </Text>
            </Pressable>
          ))}
          <Pressable
            onPress={handleVerifyKTP}
            className="flex-row items-center justify-between w-full active:opacity-60 pt-2 border-t border-slate-800"
          >
            <View className="flex-row items-center gap-2">
              <View className="h-1.5 w-1.5 rounded-full bg-slate-700" />
              <Text className="text-sm text-slate-300">KTP</Text>
            </View>
            {isVerified ? (
              <Text className="text-xs font-bold text-emerald-400">Terverifikasi</Text>
            ) : (
              <Button
                title="Verifikasi KTP"
                variant="outline"
                className="px-3 py-1.5 text-xs"
                onPress={handleVerifyKTP}
              />
            )}
          </Pressable>
        </View>
      </Card>

      {/* ============ PORTOFOLIO SAYA ============ */}
      <View className="mb-6">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-sm font-bold text-slate-300 uppercase tracking-wider">
            Portofolio Saya
          </Text>
          <Button
            title="Tambah"
            variant="outline"
            className="px-3 py-1.5 text-xs"
            onPress={() => router.push('/(jobseeker)/portfolio/upload' as any)}
          />
        </View>
        {portfolios.length > 0 ? (
          <View className="flex-row gap-3">
            {portfolios.map((item) => (
              <Pressable
                key={item.id}
                onPress={() =>
                  router.push({
                    pathname: '/(jobseeker)/portfolio/[id]',
                    params: { id: item.id },
                  } as any)
                }
                className="flex-1 aspect-[1] overflow-hidden rounded-xl bg-slate-900 border border-slate-800"
              >
                <View className="flex-1 items-center justify-center bg-slate-800 h-full p-4">
                  <View className="items-center gap-2">
                    <Ionicons
                      name={
                        item.mediaKind === 'link'
                          ? 'link-outline'
                          : item.mediaKind === 'file'
                            ? 'document-outline'
                            : 'image-outline'
                      }
                      size={32}
                      color="#D4FF00"
                    />
                  </View>
                  <Text className="mt-3 text-center text-sm font-bold text-slate-100 line-clamp-2 px-2">
                    {item.title}
                  </Text>
                  <Text className="mt-1 text-center text-xs text-slate-500 line-clamp-1 px-2">
                    {item.description}
                  </Text>
                </View>
              </Pressable>
            ))}
            <Pressable
              onPress={() => router.push('/(jobseeker)/portfolio/upload' as any)}
              className="flex-1 aspect-[1] rounded-xl bg-slate-800 border-2 border-dashed border-slate-700 flex flex-col items-center justify-center gap-2"
            >
              <Ionicons name="add-outline" size={24} color="#D4FF00" />
              <Text className="text-xs font-bold text-slate-400">Tambah</Text>
            </Pressable>
          </View>
        ) : (
          <View className="items-center py-10 bg-slate-900 rounded-xl border-2 border-dashed border-slate-800">
            <Ionicons name="briefcase-outline" size={40} color="#94A3B8" />
            <Text className="mt-4 text-lg font-black text-slate-100">
              Belum ada portofolio
            </Text>
            <Text className="mt-1 text-sm text-slate-500 text-center px-6">
              Tunjukkan hasil kerja Anda agar pemberi kerja dapat memberi tawaran.
            </Text>
            <Button
              title="Tambah Portofolio Pertama"
              className="mt-6 w-4/5"
              onPress={() => router.push('/(jobseeker)/portfolio/upload' as any)}
            />
          </View>
        )}
      </View>

      {/* ============ AKUN & BANTUAN ============ */}
      <View className="mb-6 gap-3">
        <Text className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-3">
          Akun & Bantuan
        </Text>
        <MenuRow
          label="Edit Profil & CV"
          hint="Data diri, kontak, keahlian & pengalaman"
          icon="create-outline"
          onPress={() => router.push('/(jobseeker)/edit-profile')}
        />
        <MenuRow
          label="Pengaturan"
          hint="Tema, notifikasi, tentang aplikasi"
          icon="settings-outline"
          onPress={() => router.push('/(jobseeker)/settings')}
        />
        <MenuRow
          label="Privasi & Keamanan"
          hint="Kata sandi, privasi & hapus akun"
          icon="lock-closed-outline"
          onPress={handlePrivacy}
        />
        <MenuRow
          label="Pusat Bantuan"
          hint="Pertanyaan & dukungan"
          icon="help-outline"
          onPress={handleHelpCenter}
        />
        <MenuRow
          label="Syarat & Ketentuan"
          hint="Ketentuan dan penggunaan layanan Nyambi Kerja"
          icon="document-text-outline"
          onPress={() => router.push('/(legal)/terms' as any)}
        />
        <MenuRow
          label="Kebijakan Privasi"
          hint="Cara Nyambi Kerja mengumpulkan dan memproses data Anda"
          icon="lock-closed-outline"
          onPress={() => router.push('/(legal)/privacy' as any)}
        />
      </View>

      {/* ============ KELUAR ============ */}
      <Button
        title="Keluar"
        variant="outline"
        className="mt-8 w-full border-red-500 text-red-500 dark:text-red-400"
        onPress={handleDeleteAccount}
      />
    </ScrollView>
  );
}
