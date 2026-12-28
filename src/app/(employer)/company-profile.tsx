import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StarRating } from '@/components/ui/StarRating';
import { WalletTopUpModal } from '@/components/WalletTopUpModal';
import { WalletWithdrawModal } from '@/components/WalletWithdrawModal';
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

export default function CompanyProfileScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const balance = useAppStore((s) => s.balance);
  const skills = useAppStore((s) => s.skills);
  const ratings = useAppStore((s) => s.ratings);
  const portfolios = useAppStore((s) => s.portfolios);
  const logout = useAppStore((s) => s.logout);

  const initial = (user?.name ?? 'P').charAt(0).toUpperCase();

  const userRatings = ratings.filter(
    (r) => r.targetKind === 'employer' && r.targetKey === user?.name,
  );
  const avgRating =
    userRatings.length > 0
      ? userRatings.reduce((sum, r) => sum + r.stars, 0) / userRatings.length
      : 0;

  const completionItems = [
    { label: 'Nama Perusahaan', filled: !!user?.name?.trim(), key: 'name' },
    { label: 'Email', filled: !!user?.email?.trim(), key: 'email' },
    { label: 'Industri', filled: skills.length > 0, key: 'skills' },
    { label: 'Lokasi', filled: !!user?.phone?.trim(), key: 'phone' },
    { label: 'Deskripsi', filled: portfolios.length > 0, key: 'portfolios' },
  ];
  const completionPercent = Math.round(
    (completionItems.filter((f) => f.filled).length / completionItems.length) * 100,
  );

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

  const handleLogout = () => {
    Alert.alert(
      'Keluar',
      'Apakah Anda yakin ingin keluar dari akun ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: () => {
            logout();
            router.replace('/(auth)' as any);
          },
        },
      ],
    );
  };

  return (
    <ScrollView className="flex-1 bg-slate-950" contentContainerClassName="px-5 pb-16 pt-6">
      {/* ============ HEADER ============ */}
      <View className="flex-row items-start gap-4 mb-6">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-primary border-2 border-slate-700">
          <Text className="text-5xl font-black text-slate-950">{initial}</Text>
        </View>
        <View className="flex-1 min-w-0">
          <Text className="text-2xl font-black text-slate-100 leading-tight">
            {user?.name ?? 'Perusahaan'}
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

      {/* ============ KEAHLIAN ============ */}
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
              onPress={() => router.push('/(employer)/company-profile')}
              className="h-9 min-w-[44px] items-center justify-center rounded-full border-2 border-dashed border-primary/50 px-2.5"
            >
              <Text className="text-xs font-bold text-primary">+</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => router.push('/(employer)/company-profile')}
            className="h-9 min-w-[44px] items-center justify-center rounded-full border-2 border-dashed border-primary/50 px-2.5"
          >
            <Text className="text-xs font-bold text-primary">+ Tambah</Text>
          </Pressable>
        )}
      </View>

      {/* ============ VERIFIKASI & RATING ============ */}
      <View className="flex-row items-center justify-between mb-6">
        <View className="flex-row items-center gap-2">
          <Pressable
            onPress={handleVerifyKTP}
            className="px-2 py-0.5 rounded-full text-xs font-bold bg-yellow-500/10 border border-yellow-500/20 text-yellow-400"
          >
            <Text className="text-yellow-400">Belum terverifikasi</Text>
          </Pressable>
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
      <Pressable onPress={() => router.push('/(employer)/wallet')} className="mb-6 w-full">
        <Card className="flex-row items-center justify-between p-5">
          <View className="flex-1 flex-row items-center gap-3">
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
              <Ionicons name="wallet-outline" size={24} color="#D4FF00" />
            </View>
            <View className="flex-1 min-w-0">
              <Text className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                Saldo Perusahaan
              </Text>
              <Text className="mt-0.5 text-2xl font-black text-slate-900 dark:text-white">
                {formatRupiah(balance)}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </Card>
      </Pressable>

      {/* ============ QUICK STATS ============ */}
      <View className="mb-6 flex-row gap-3">
        <Pressable className="flex-1">
          <Card className="items-center p-4">
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 mb-2">
              <Ionicons name="briefcase-outline" size={24} color="#D4FF00" />
            </View>
            <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center">
              Lowongan Aktif
            </Text>
            <Text className="mt-1 text-xl font-black text-slate-100">3</Text>
          </Card>
        </Pressable>
        <Pressable className="flex-1">
          <Card className="items-center p-4">
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20 mb-2">
              <Ionicons name="people-outline" size={24} color="#D4FF00" />
            </View>
            <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center">
              Pelamar Baru
            </Text>
            <Text className="mt-1 text-xl font-black text-slate-100">12</Text>
          </Card>
        </Pressable>
        <Pressable className="flex-1">
          <Card className="items-center p-4">
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20 mb-2">
              <Ionicons name="checkmark-circle-outline" size={24} color="#D4FF00" />
            </View>
            <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center">
              Tugas Selesai
            </Text>
            <Text className="mt-1 text-xl font-black text-slate-100">45</Text>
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
              onPress={() => router.push('/(employer)/company-profile')}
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

      {/* ============ PORTOFOLIO PERUSAHAAN ============ */}
      <View className="mb-6">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-sm font-bold text-slate-300 uppercase tracking-wider">
            Portofolio Perusahaan
          </Text>
          <Button
            title="Tambah"
            variant="outline"
            className="px-3 py-1.5 text-xs"
            onPress={() => router.push('/(employer)/company-profile' as any)}
          />
        </View>
        {portfolios.length > 0 ? (
          <View className="flex-row gap-3">
            {portfolios.map((item) => (
              <Pressable
                key={item.id}
                className="flex-1 aspect-[1] overflow-hidden rounded-xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center"
              >
                <Ionicons name="image-outline" size={32} color="#D4FF00" />
                <Text className="mt-2 text-center text-xs font-bold text-slate-100 line-clamp-1 px-2">
                  {item.title}
                </Text>
              </Pressable>
            ))}
            <Pressable
              onPress={() => router.push('/(employer)/company-profile' as any)}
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
              Tunjukkan hasil kerja perusahaan agar pekerja dapat memilih Anda.
            </Text>
            <Button
              title="Tambah Portofolio Pertama"
              className="mt-6 w-4/5"
              onPress={() => router.push('/(employer)/company-profile' as any)}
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
          hint="Data perusahaan, kontak, industri & deskripsi"
          icon="create-outline"
          onPress={() => router.push('/(employer)/company-profile')}
        />
        <MenuRow
          label="Pengaturan"
          hint="Tema, notifikasi, tentang aplikasi"
          icon="settings-outline"
          onPress={() => router.push('/(employer)/settings')}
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
        onPress={handleLogout}
      />

      <WalletTopUpModal
        visible={false}
        onClose={() => {}}
        onSuccess={() => Alert.alert('Top-up berhasil', 'Saldo perusahaan telah bertambah.')}
      />
      <WalletWithdrawModal
        visible={false}
        onClose={() => {}}
        onSuccess={() => Alert.alert('Penarikan berhasil', 'Saldo telah ditarik ke rekening tujuan.')}
      />
    </ScrollView>
  );
}
