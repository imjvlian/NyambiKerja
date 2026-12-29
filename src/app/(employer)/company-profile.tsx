import { useProfileSave } from '@/hooks/useProfileSave';
import * as ImagePicker from 'expo-image-picker';
import { closeAccount as logout } from '@/lib/accountSession';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useEmployer } from '@/hooks/useEmployer';
import { useAppStore } from '@/store/useAppStore';
import { companyCompletion, companyError, normalizeCompany, type Company } from '@/utils/company';
import { formatRupiah } from '@/utils/format';

const links = [
  ['settings-outline', 'Pengaturan', '/(employer)/settings'],
  ['document-text-outline', 'Syarat dan ketentuan', '/(legal)/terms'],
  ['shield-checkmark-outline', 'Kebijakan privasi', '/(legal)/privacy'],
] as const;

export default function CompanyProfileScreen() {
  const user = useAppStore(s => s.user);
  const balance = useAppStore(s => s.balance);
  const ratings = useAppStore(s => s.ratings);
  const { company, companyName, gigs } = useEmployer();
  const { commit, saving } = useProfileSave();
  const [logo, setLogo] = useState(user?.photo);
  const [draft, setDraft] = useState<Company | null>(null);
  const [error, setError] = useState('');
  const profile = company ?? { name: companyName, city: '', industry: '', description: '', website: '' };
  const completion = companyCompletion(draft ?? profile);
  const targets = new Set(gigs.map(gig => 'gig:' + gig.id));
  const reviews = ratings.filter(item => item.targetKind === 'employer' && targets.has(item.targetKey));

  function field(key: keyof Company) {
    return {
      value: draft?.[key] ?? '',
      onChangeText: (text: string) => {
        setError('');
        setDraft(current => current && { ...current, [key]: text });
      },
    };
  }

  async function pickLogo() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
      if (!result.canceled) setLogo(result.assets[0].uri);
    } catch {
      setError('Logo tidak dapat dibuka. Coba gambar lain.');
    }
  }

  async function save() {
    if (!draft) return;
    const clean = normalizeCompany(draft);
    const problem = companyError(clean);
    if (problem) return setError(problem);
    if (!await commit({ company: clean, name: clean.name, photo: logo })) return setError('Profil belum tersimpan. Periksa akun perusahaan Anda.');
    setDraft(null);
    setError('');
  }

  function confirmLogout() {
    Alert.alert('Keluar dari akun?', 'Anda perlu masuk kembali untuk mengelola perusahaan.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => logout() },
    ]);
  }

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets contentContainerClassName="gap-4 px-5 pb-16 pt-6">
      <Text className="text-2xl font-black text-slate-900 dark:text-white">Profil perusahaan</Text>
      <View className="gap-4 rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-5">
        <View className="flex-row items-center gap-3">
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-primary">
            {(draft ? logo : user?.photo)
              ? <Image source={{ uri: draft ? logo : user?.photo }} className="h-14 w-14 rounded-2xl" />
              : <Ionicons name="business-outline" size={28} color="#0F172A" />}
          </View>
          <View className="flex-1 gap-1">
            <Text className="text-xl font-black text-slate-900 dark:text-white">{companyName || 'Perusahaan saya'}</Text>
            {!!user?.email && <Text selectable className="text-sm text-slate-600 dark:text-slate-300">{user.email}</Text>}
          </View>
        </View>
        <View className="gap-2">
          <View className="flex-row items-center gap-2">
            <Text className="flex-1 font-semibold text-slate-600 dark:text-slate-300">Kelengkapan profil</Text>
            <Text className="font-bold text-lime-800 dark:text-primary">{completion}%</Text>
          </View>
          <View className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <View className="h-full rounded-full bg-primary" style={{ width: `${completion}%` }} />
          </View>
        </View>
      </View>
      {draft ? (
        <Card className="gap-4">
          <Text className="text-lg font-black text-slate-900 dark:text-white">Edit profil</Text>
          <Button title={logo ? 'Ganti logo' : 'Pilih logo'} variant="outline" disabled={saving} onPress={pickLogo} />
          <Text className="text-sm text-slate-500 dark:text-slate-300">Logo dapat dilihat melalui tautan publik. Maksimal 5 MB.</Text>
          <Input label="Nama perusahaan" {...field('name')} />
          <Input label="Kota atau kabupaten" {...field('city')} />
          <Input label="Bidang usaha" {...field('industry')} />
          <Input label="Deskripsi perusahaan" placeholder="Ceritakan kegiatan dan lingkungan kerja perusahaan"
            {...field('description')} multiline numberOfLines={4} />
          <Text className="text-xs text-slate-600 dark:text-slate-400">Minimal 20 karakter · {draft.description.trim().length}/600</Text>
          <Input label="Situs (opsional)" placeholder="https://contoh.id" {...field('website')} />
          {!!error && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" className="text-sm text-red-700 dark:text-red-400">{error}</Text>}
          <Button title={saving ? 'Menyimpan…' : 'Simpan profil'} disabled={saving} onPress={save} />
          <Button title="Batal" variant="outline" onPress={() => { setDraft(null); setError(''); }} />
        </Card>
      ) : (
        <>
          <Card className="gap-3">
            <Text className="text-lg font-black text-slate-900 dark:text-white">Tentang perusahaan</Text>
            {company ? (
              <>
                <Text className="font-semibold text-slate-700 dark:text-slate-200">{company.industry} · {company.city}</Text>
                <Text selectable className="leading-6 text-slate-600 dark:text-slate-300">{company.description}</Text>
                {!!company.website && <Text selectable className="font-semibold text-blue-700 dark:text-blue-300">{company.website}</Text>}
              </>
            ) : (
              <Text className="leading-6 text-slate-600 dark:text-slate-300">Tambahkan kota, bidang usaha, dan deskripsi agar calon pelamar mengenal perusahaan Anda.</Text>
            )}
            {reviews.length > 0 && (
              <Text className="font-semibold text-slate-700 dark:text-slate-200">
                {(reviews.reduce((sum, item) => sum + item.stars, 0) / reviews.length).toFixed(1)} / 5 · {reviews.length} ulasan tugas
              </Text>
            )}
            <Button title={company ? 'Edit profil' : 'Lengkapi profil'} onPress={() => { setLogo(user?.photo); setDraft(profile); }} />
          </Card>
          <Pressable accessibilityRole="button" onPress={() => router.push('/(employer)/wallet')} className="active:opacity-60">
            <Card className="flex-row items-center gap-3">
              <Ionicons name="wallet-outline" size={24} color="#64748B" />
              <View className="flex-1">
                <Text className="text-sm text-slate-600 dark:text-slate-400">Dompet perusahaan</Text>
                <Text className="text-lg font-black text-slate-900 dark:text-white">{formatRupiah(balance)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
            </Card>
          </Pressable>
          <Card>
            {links.map(([icon, label, href]) => (
              <Pressable key={href} accessibilityRole="button" onPress={() => router.push(href)}
                className="min-h-12 flex-row items-center gap-3 active:opacity-60">
                <Ionicons name={icon} size={21} color="#64748B" />
                <Text className="flex-1 font-bold text-slate-900 dark:text-white">{label}</Text>
                <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
              </Pressable>
            ))}
          </Card>
          <Button title="Keluar dari akun" variant="danger" onPress={confirmLogout} />
        </>
      )}
    </ScrollView>
  );
}
