import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useAppStore } from '@/store/useAppStore';

export default function CompanyProfileScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const theme = useAppStore((s) => s.theme);
  const logout = useAppStore((s) => s.logout);
  const [companyName, setCompanyName] = useState(user?.name ?? '');
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-white dark:bg-slate-900">
      <ScrollView contentContainerClassName="px-5 pb-10 pt-6" keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()}>
          <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
        </Pressable>
        <Text className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Profil perusahaan</Text>

        <View className="mt-5 gap-4">
          <Input label="Nama perusahaan" value={companyName} onChangeText={setCompanyName} placeholder="PT Contoh Sejahtera" />
          <Input label="Industri" value={industry} onChangeText={setIndustry} placeholder="Teknologi, F&B, Retail..." />
          <Input label="Lokasi" value={location} onChangeText={setLocation} placeholder="Jakarta" />
          <Input label="Deskripsi singkat" value={description} onChangeText={setDescription} placeholder="Tentang perusahaan kamu..." multiline numberOfLines={4} />
          <Input label="Website (opsional)" value={website} onChangeText={setWebsite} placeholder="https://contoh.id" keyboardType="default" />
        </View>

        <Button
          title="Simpan profil"
          className="mt-6"
          onPress={() => {
            if (companyName.trim()) updateProfile({ name: companyName.trim(), email: user?.email ?? 'demo@nyambikerja.id' });
            Alert.alert('Profil tersimpan (demo)', 'Profil perusahaan akan tersimpan di Supabase pada tahap backend.');
          }}
        />

        <Card className="mt-5">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="font-bold text-slate-900 dark:text-white">Tema aplikasi</Text>
              <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">Saat ini: {theme === 'dark' ? 'Gelap' : 'Terang'}</Text>
            </View>
            <ThemeToggle />
          </View>
        </Card>

        <Button title="Kelola lowongan saya" variant="outline" className="mt-5" onPress={() => router.push('/(employer)/jobs')} />
        <Button title="Keluar akun" variant="danger" className="mt-3" onPress={logout} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
