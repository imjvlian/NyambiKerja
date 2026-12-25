import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { OWNER_EMAIL } from '@/constants/owner';
import { useAppStore } from '@/store/useAppStore';

export default function CompanyProfileScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const logout = useAppStore((s) => s.logout);
  const login = useAppStore((s) => s.login);
  const isOwner = user?.email.trim().toLowerCase() === OWNER_EMAIL;
  const [companyName, setCompanyName] = useState(user?.name ?? '');
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-slate-50 dark:bg-slate-950">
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
            if (companyName.trim()) updateProfile({ name: companyName.trim(), email: user?.email ?? 'pengguna@nyambikerja.id' });
            Alert.alert('Profil Tersimpan', 'Profil perusahaan Anda telah diperbarui.');
          }}
        />

        <Button title="Kelola lowongan saya" variant="outline" className="mt-5" onPress={() => router.push('/(employer)/jobs')} />
        <Button title="Pengaturan" variant="outline" className="mt-3" onPress={() => router.push('/(employer)/settings')} />
        {isOwner ? (
          <Button
            title="Masuk sebagai Admin"
            className="mt-3"
            onPress={() => login({ name: user?.name ?? 'Admin', email: user?.email ?? OWNER_EMAIL, role: 'admin' })}
          />
        ) : null}
        <Button title="Keluar akun" variant="danger" className="mt-3" onPress={logout} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
