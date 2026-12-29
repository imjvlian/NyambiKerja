import { closeAccount as logout } from '@/lib/accountSession';
import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';
import { ProfileHistory } from '@/components/ProfileHistory';
import { ProfileCertificates } from '@/components/ProfileCertificates';
import { ProfileResume } from '@/components/ProfileResume';
import { WorkAvailability } from '@/components/WorkAvailability';
import { JOB_TYPE_LABELS } from '@/data/options';
import { readSkills } from '@/utils/skills';
import { formatRupiah } from '@/utils/format';
import { profileCompletion, type ProfileField } from '@/utils/profileCompletion';

type Icon = keyof typeof Ionicons.glyphMap;

function MenuRow({ icon, title, detail, onPress }: {
  icon: Icon;
  title: string;
  detail?: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      className="min-h-[52px] flex-row items-center gap-3 py-2 active:opacity-60">
      <Ionicons name={icon} size={20} color="#8492A6" />
      <Text className="flex-1 font-semibold text-slate-800 dark:text-slate-100">{title}</Text>
      {detail && <Text className="text-xs text-slate-500 dark:text-slate-400">{detail}</Text>}
      <Ionicons name="chevron-forward" size={16} color="#8492A6" />
    </Pressable>
  );
}

function InfoGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mt-5">
      <Text className="mb-2 text-lg font-bold text-slate-900 dark:text-white">{title}</Text>
      <View className="rounded-2xl border border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900">
        {children}
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const prefs = user?.jobPreferences;
  const preferenceSummary = prefs && [...prefs.categories, ...prefs.types.map(t => JOB_TYPE_LABELS[t]), ...prefs.modes].join(' · ');
  const balance = useAppStore((s) => s.balance);
  const applied = useAppStore((s) => s.appliedJobIds.length);
  const claimed = useAppStore((s) => s.claimedGigIds.length);
  const saved = useAppStore((s) => s.savedJobIds.length);
  const portfolios = useAppStore((s) => s.portfolios);
  const skills = useAppStore((s) => s.skills);
  const ratings = useAppStore((s) => s.ratings);
  const dark = useAppStore((s) => s.theme === 'dark');
  const accent = dark ? '#D4FF00' : '#4D7C0F';
  const name = user?.name.trim() || 'Pengguna';
  const reviews = ratings.filter((r) => r.targetKind === 'worker' && r.targetKey === user?.name);
  const score = reviews.length ? (reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length).toFixed(1) : null;
  const [expanded, setExpanded] = useState(false);
  const { fields, completed, percent } = profileCompletion(user, skills);
  const edit = (field: ProfileField | 'all') => router.push({
    pathname: '/(jobseeker)/edit-profile', params: { field },
  });
  const stats = [
    { title: 'Lamaran', count: applied, icon: 'document-text-outline', route: '/(jobseeker)/applications' },
    { title: 'Sampingan', count: claimed, icon: 'briefcase-outline', route: '/(jobseeker)/gigs' },
    { title: 'Tersimpan', count: saved, icon: 'bookmark-outline', route: '/(jobseeker)/saved' },
  ] as const;

  return (
    <ScrollView className="flex-1 bg-white dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <View className="flex-row items-center justify-between">
        <Text className="flex-1 text-2xl font-black text-slate-900 dark:text-white">Profil</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Pratinjau profil publik"
          onPress={() => router.push('/profile-preview')}
          className="mr-2 h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
          <Ionicons name="eye-outline" size={21} color={accent} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => edit('all')}
          className="min-h-[44px] flex-row items-center gap-2 rounded-full bg-slate-100 px-4 dark:bg-slate-800">
          <Ionicons name="create-outline" size={18} color={accent} />
          <Text className="text-sm font-bold text-slate-900 dark:text-white">Edit profil</Text>
        </Pressable>
      </View>

      <View className="mt-5 flex-row items-center gap-4">
        {user?.photo ? (
          <Image source={{ uri: user.photo }} className="h-20 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
        ) : (
          <View className="h-20 w-20 items-center justify-center rounded-full bg-primary">
            <Text className="text-3xl font-black text-slate-950">{name.charAt(0).toUpperCase()}</Text>
          </View>
        )}
        <View className="flex-1">
          <Text numberOfLines={2} className="text-xl font-black text-slate-900 dark:text-white">{name}</Text>
          <Text numberOfLines={1} className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{user?.email}</Text>
          <View className="mt-1.5 flex-row items-center gap-1">
            <Ionicons name={score ? 'star' : 'star-outline'} color="#D97706" size={15} />
            <Text className="flex-1 text-xs text-slate-600 dark:text-slate-400">
              {score ? `${score} · ${reviews.length} ulasan` : 'Belum ada ulasan'}
            </Text>
          </View>
        </View>
      </View>

      <WorkAvailability />
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
        onPress={() => setExpanded(!expanded)} className="mt-1 py-1">
        <View className="flex-row items-center justify-between">
          <Text className="font-semibold text-slate-800 dark:text-slate-100">Kelengkapan profil</Text>
          <Text className="font-black text-lime-800 dark:text-primary">{percent}%</Text>
        </View>
        <View className="my-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <View className="h-full rounded-full bg-lime-600 dark:bg-primary" style={{ width: `${percent}%` }} />
        </View>
        <View className="flex-row items-center justify-between gap-2">
          <Text className="flex-1 text-xs text-slate-600 dark:text-slate-400">
            {percent === 100 ? 'Semua bagian lengkap' : `${completed} dari ${fields.length} bagian lengkap`}
          </Text>
          <Text className="text-xs font-bold text-lime-800 dark:text-primary">{expanded ? 'Tutup' : 'Lihat rincian'}</Text>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={14} color={accent} />
        </View>
      </Pressable>
      {expanded && (
        <View className="mt-2 rounded-2xl bg-slate-50 px-4 py-1 dark:bg-slate-900">
          {fields.map(({ key, label, complete }) => (
            <Pressable key={key} accessibilityRole="button" accessibilityLabel={`${label}, ${complete ? 'lengkap' : 'belum lengkap'}`}
              onPress={() => edit(key)} className="min-h-[44px] flex-row items-center gap-2">
              <Ionicons name={complete ? 'checkmark-circle' : 'ellipse-outline'} size={19}
                color={complete ? accent : '#8492A6'} />
              <Text className="flex-1 font-medium text-slate-800 dark:text-slate-100">{label}</Text>
              {!complete && <Text className="text-xs font-bold text-lime-800 dark:text-primary">Lengkapi</Text>}
              <Ionicons name="chevron-forward" size={15} color="#8492A6" />
            </Pressable>
          ))}
        </View>
      )}
      <View className="mt-2 flex-row flex-wrap items-center gap-x-2 gap-y-1">
        {readSkills(skills, user?.skillRatings).map(({ name, level }) => (
          <Pressable key={name} accessibilityRole="button" accessibilityHint="Edit keahlian"
            onPress={() => edit('skills')} className="max-w-full min-h-[44px] justify-center">
            <View className="rounded-full bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
              <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {name}{level && <Text className="font-bold text-lime-800 dark:text-primary"> · {level}</Text>}
              </Text>
            </View>
          </Pressable>
        ))}
        <Pressable accessibilityRole="button" accessibilityLabel="Edit keahlian" onPress={() => edit('skills')}
          className="min-h-[44px] min-w-[44px] flex-row items-center justify-center">
          <Ionicons name="add-circle-outline" size={21} color={accent} />
          {!skills.length && <Text className="ml-1 font-bold text-lime-800 dark:text-primary">Tambah keahlian</Text>}
        </Pressable>
      </View>

      <View className="mt-3 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
        <Pressable accessibilityRole="button" onPress={() => router.push('/(jobseeker)/wallet')}
          className="flex-row items-center gap-3 bg-white dark:bg-slate-900 px-4 py-3">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Ionicons name="wallet-outline" size={22} color={accent} />
          </View>
          <View className="flex-1">
            <Text className="text-xs font-medium text-slate-600 dark:text-slate-300">Saldo dompet</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit className="text-xl font-black text-slate-900 dark:text-white">{formatRupiah(balance)}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={accent} />
        </Pressable>
        <View className="flex-row items-center bg-slate-50 py-3 dark:bg-slate-900/60">
          {stats.map((stat, index) => (
            <Pressable key={stat.title} accessibilityRole="button" onPress={() => router.push(stat.route)}
              className={`flex-1 items-center gap-1 px-1 py-1 ${index ? 'border-l border-slate-200 dark:border-slate-700' : ''}`}>
              <View className="flex-row items-center gap-1.5">
                <Ionicons name={stat.icon} size={17} color={accent} />
                <Text className="text-lg font-black text-slate-900 dark:text-white">{stat.count}</Text>
              </View>
              <Text className="text-center text-xs font-medium text-slate-600 dark:text-slate-300">{stat.title}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable accessibilityRole="button" onPress={() => router.push('/freelancer-boost')}
        className="mt-4 flex-row items-center gap-3 rounded-2xl bg-lime-100 p-4 active:opacity-70 dark:bg-lime-950">
        <Ionicons name="rocket-outline" size={22} color={accent} />
        <View className="flex-1 gap-1">
          <Text className="font-bold text-slate-900 dark:text-white">Boost Freelancer</Text>
          <Text className="text-sm text-slate-700 dark:text-slate-200">Lihat durasi dan harga promosi profil</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={accent} />
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.push('/job-preferences')}
        className="mt-4 flex-row items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <Ionicons name="options-outline" size={22} color={accent} />
        <View className="flex-1 gap-1">
          <Text className="text-base font-bold text-slate-900 dark:text-white">Preferensi pekerjaan</Text>
          {!prefs && <Text className="text-sm text-slate-600 dark:text-slate-300">Atur bidang, sistem kerja, dan gaji.</Text>}
          {!!preferenceSummary && <Text numberOfLines={2} className="text-sm text-slate-600 dark:text-slate-300">{preferenceSummary}</Text>}
          {prefs && (prefs.minMonthly || prefs.maxMonthly) ? (
            <Text className="text-sm font-semibold text-lime-800 dark:text-primary">
              {prefs.minMonthly && prefs.maxMonthly
                ? formatRupiah(prefs.minMonthly) + ' – ' + formatRupiah(prefs.maxMonthly)
                : prefs.minMonthly ? 'Mulai ' + formatRupiah(prefs.minMonthly) : 'Hingga ' + formatRupiah(prefs.maxMonthly!)} / bulan
            </Text>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={17} color="#8492A6" />
      </Pressable>
      <ProfileResume accent={accent} />
      <ProfileHistory user={user} onEdit={edit} />
      <ProfileCertificates certificates={user?.certificates ?? []} accent={accent} />

      <View className="mt-4 flex-row items-center justify-between">
        <Pressable accessibilityRole="button" onPress={() => router.push('/(jobseeker)/portfolio')}
          className="min-h-[44px] flex-row items-center gap-2">
          <Text className="text-lg font-bold text-slate-900 dark:text-white">Portofolio ({portfolios.length})</Text>
          <Ionicons name="chevron-forward" size={16} color="#8492A6" />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push('/(jobseeker)/portfolio/upload')}
          className="min-h-[44px] flex-row items-center gap-1">
          <Ionicons name="add" size={17} color={accent} />
          <Text className="font-bold text-lime-800 dark:text-primary">Tambah</Text>
        </Pressable>
      </View>
      {portfolios.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3">
          {portfolios.map((item) => (
            <Pressable key={item.id} accessibilityRole="button"
              onPress={() => router.push({ pathname: '/(jobseeker)/portfolio/[id]', params: { id: item.id } })}
              className="w-44 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
              <Ionicons name={item.mediaKind === 'link' ? 'link-outline' : item.mediaKind === 'file' ? 'document-outline' : 'image-outline'}
                size={22} color={accent} />
              <Text numberOfLines={2} className="mt-2 font-bold text-slate-900 dark:text-white">{item.title}</Text>
              <Text numberOfLines={1} className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.description}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <Pressable accessibilityRole="button" onPress={() => router.push('/(jobseeker)/portfolio/upload')}
          className="flex-row items-center gap-3 rounded-2xl border border-dashed border-slate-300 p-4 dark:border-slate-700">
          <Ionicons name="images-outline" size={24} color="#8492A6" />
          <Text className="flex-1 text-sm text-slate-600 dark:text-slate-300">Tambahkan contoh hasil kerja pertama Anda.</Text>
        </Pressable>
      )}

      <InfoGroup title="Akun">
        <MenuRow icon="settings-outline" title="Pengaturan" onPress={() => router.push('/(jobseeker)/settings')} />
        <MenuRow icon="id-card-outline" title="Verifikasi KTP" detail="Belum terverifikasi"
          onPress={() => Alert.alert('Verifikasi KTP', 'Verifikasi belum tersedia. Aplikasi tidak menyimpan KTP Anda.')} />
        <MenuRow icon="shield-checkmark-outline" title="Privasi dan keamanan"
          onPress={() => Alert.alert('Privasi dan keamanan', 'Perubahan kata sandi dan penghapusan akun belum tersedia.')} />
      </InfoGroup>
      <InfoGroup title="Bantuan dan kebijakan">
        <MenuRow icon="help-circle-outline" title="Pusat bantuan"
          onPress={() => Alert.alert('Pusat bantuan', 'Layanan bantuan belum tersedia.')} />
        <MenuRow icon="document-text-outline" title="Syarat dan ketentuan" onPress={() => router.push('/(legal)/terms')} />
        <MenuRow icon="lock-closed-outline" title="Kebijakan privasi" onPress={() => router.push('/(legal)/privacy')} />
      </InfoGroup>
      <Pressable accessibilityRole="button" className="mt-5 min-h-[48px] flex-row items-center justify-center gap-2 rounded-xl bg-red-50 dark:bg-red-500/10"
        onPress={() => Alert.alert('Keluar dari akun?', user?.resume
          ? 'Salinan CV di aplikasi akan dihapus. File asli tetap tersedia di perangkat Anda.'
          : 'Anda perlu masuk kembali untuk menggunakan aplikasi.', [
          { text: 'Batal', style: 'cancel' }, { text: 'Keluar', style: 'destructive', onPress: logout },
        ])}>
        <Ionicons name="log-out-outline" size={20} color="#EF4444" />
        <Text className="font-bold text-red-700 dark:text-red-400">Keluar akun</Text>
      </Pressable>
    </ScrollView>
  );
}
