import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAppStore } from '@/store/useAppStore';

export default function EditProfileScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const savedSkills = useAppStore((s) => s.skills);
  const setSkillsStored = useAppStore((s) => s.setSkills);
  const storedLocation = useAppStore((s) => s.location);
  const setStoredLocation = useAppStore((s) => s.setLocation);
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState(() => storedLocation);
  const [skills, setSkills] = useState(() => savedSkills.join(', '));

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView contentContainerClassName="px-5 pb-10 pt-6" keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()}>
          <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
        </Pressable>
        <Text className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Edit profil</Text>

        <View className="mt-5 gap-4">
          <Input label="Nama lengkap" value={name} onChangeText={setName} placeholder="Nama kamu" />
          <Input label="Email" value={email} onChangeText={setEmail} placeholder="email@contoh.id" keyboardType="email-address" />
          <Input label="Nomor HP" value={phone} onChangeText={setPhone} placeholder="08xxxxxxxxxx" keyboardType="phone-pad" />
          <Input label="Kota / lokasi" value={location} onChangeText={setLocation} placeholder="Jakarta" />
          <Input label="Keahlian (pisah koma)" value={skills} onChangeText={setSkills} placeholder="React Native, Figma, Excel" />
        </View>

        <Card className="mt-5">
          <Text className="font-bold text-slate-900 dark:text-white">CV / Resume</Text>
          <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">resume-terbaru.pdf · belum ada berkas yang terunggah.</Text>
          <Button title="Unggah CV" variant="outline" className="mt-3" onPress={() => Alert.alert('Unggah CV', 'Berkas CV Anda akan terhubung ke setiap lamaran yang dikirim.')} />
        </Card>

        <Button
          title="Simpan profil"
          className="mt-6"
          onPress={() => {
            updateProfile({ name: name.trim() || 'Pengguna', email: email.trim() || 'pengguna@nyambikerja.id' });
            setSkillsStored(skills.split(',').map((s) => s.trim()).filter(Boolean));
            setStoredLocation(location.trim() || 'Jakarta');
            Alert.alert('Profil Tersimpan', 'Nama, email, dan keahlian Anda telah diperbarui. Rekomendasi di beranda akan menyesuaikan.');
            router.back();
          }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
