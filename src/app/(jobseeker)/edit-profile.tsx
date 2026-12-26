import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAppStore } from '@/store/useAppStore';

interface WorkExperience {
  jabatan: string;
  perusahaan: string;
  tahun: string;
}

interface Education {
  sekolah: string;
  jurusan: string;
  lulus: string;
}

export default function EditProfileScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const setSkillsStored = useAppStore((s) => s.setSkills);
  const setStoredLocation = useAppStore((s) => s.setLocation);

  const initial = (user?.name ?? 'P').charAt(0).toUpperCase();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [photo, setPhoto] = useState(user?.photo ?? '');
  const [location, setLocation] = useState(() => useAppStore.getState().location);
  const [skills, setSkills] = useState(() => useAppStore.getState().skills.join(', '));
  const [experience, setExperience] = useState<WorkExperience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);

  const handleChangePhoto = async () => {
    const permission = await ImagePicker.getMediaLibraryPermissionsAsync();
    if (permission.granted === false) {
      const requested = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (requested.granted === false) {
        Alert.alert('Izin galeri', 'Izinkan akses galeri untuk memilih foto profil.');
        return;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPhoto(result.assets[0].uri);
    }
  };

  const addExperience = () => setExperience([...experience, { jabatan: '', perusahaan: '', tahun: '' }]);
  const removeExperience = (index: number) => setExperience(experience.filter((_, i) => i !== index));

  const addEducation = () => setEducation([...education, { sekolah: '', jurusan: '', lulus: '' }]);
  const removeEducation = (index: number) => setEducation(education.filter((_, i) => i !== index));

  const handleSave = () => {
    updateProfile({
      name: name.trim() || 'Pengguna',
      email: email.trim() || 'pengguna@nyambikerja.id',
      phone: phone.trim() || undefined,
      photo: photo.trim() || undefined,
    });
    setSkillsStored(skills.split(',').map((s) => s.trim()).filter(Boolean));
    setStoredLocation(location.trim() || 'Jakarta');
    Alert.alert('Profil Tersimpan', 'Nama, email, nomor HP, keahlian, dan lokasi Anda telah diperbarui.');
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView contentContainerClassName="px-5 pb-10 pt-6" keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} className="mb-2">
          <Ionicons name="arrow-back" size={24} color="#D4FF00" />
        </Pressable>
        <Text className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Edit Profil</Text>
        <Text className="mt-1 text-sm text-slate-500 dark:text-slate-400">Perbarui data diri dan keahlian Anda.</Text>

        <View className="mt-10 items-center gap-3">
          <Pressable onPress={handleChangePhoto} className="relative">
            {photo ? (
              <Image
                source={{ uri: photo }}
                className="h-32 w-32 rounded-full border-4 border-white dark:border-slate-800 shadow-xl"
              />
            ) : (
              <View className="h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-primary to-emerald-500 border-4 border-white dark:border-slate-800 shadow-xl">
                <Text className="text-5xl font-black text-slate-950">{initial}</Text>
              </View>
            )}
            <Pressable className="absolute bottom-0 right-0 h-12 w-12 rounded-full bg-primary items-center justify-center shadow-lg border-4 border-white dark:border-slate-950">
              <Ionicons name="camera-outline" size={24} color="#0F172A" />
            </Pressable>
          </Pressable>
          <Text className="text-sm text-slate-500 dark:text-slate-400">Tekan foto untuk mengganti</Text>
        </View>

        <View className="mt-10 gap-4">
          <Input label="Nama lengkap" value={name} onChangeText={setName} placeholder="Nama lengkap Anda" />
          <Input label="Email" value={email} onChangeText={setEmail} placeholder="email@contoh.id" keyboardType="email-address" />
          <Input label="Nomor HP" value={phone} onChangeText={setPhone} placeholder="08xxxxxxxxxx" keyboardType="phone-pad" />
          <Input label="Kota / lokasi" value={location} onChangeText={setLocation} placeholder="Jakarta" />
          <Input label="Keahlian (pisah koma)" value={skills} onChangeText={setSkills} placeholder="React Native, Figma, Excel" />
        </View>

        <Card className="mt-10 gap-4 p-6">
          <View className="flex-row justify-between items-start mb-2">
            <Text className="font-black text-slate-900 dark:text-white text-lg">Pengalaman Kerja</Text>
            <Pressable onPress={addExperience} className="active:opacity-80">
              <Ionicons name="add-outline" size={20} color="#D4FF00" />
            </Pressable>
          </View>
          <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Tambahkan riwayat pekerjaan Anda.</Text>
          {experience.map((item, index) => (
            <View key={index} className="flex-row gap-4 mt-4">
              <View className="flex-1">
                <Input
                  value={item.jabatan}
                  onChangeText={(t) =>
                    setExperience(experience.map((x, i) => (i === index ? { ...x, jabatan: t } : x)))
                  }
                  placeholder="Jabatan"
                />
              </View>
              <View className="flex-1">
                <Input
                  value={item.perusahaan}
                  onChangeText={(t) =>
                    setExperience(experience.map((x, i) => (i === index ? { ...x, perusahaan: t } : x)))
                  }
                  placeholder="Perusahaan"
                />
              </View>
              <View className="w-32">
                <Input
                  value={item.tahun}
                  onChangeText={(t) => setExperience(experience.map((x, i) => (i === index ? { ...x, tahun: t } : x)))}
                  placeholder="Tahun"
                  keyboardType="numeric"
                />
              </View>
              <Pressable onPress={() => removeExperience(index)} className="active:opacity-80">
                <Ionicons name="trash-outline" size={20} color="#EF4444" />
              </Pressable>
            </View>
          ))}
        </Card>

        <Card className="mt-6 gap-4 p-6">
          <View className="flex-row justify-between items-start mb-2">
            <Text className="font-black text-slate-900 dark:text-white text-lg">Pendidikan</Text>
            <Pressable onPress={addEducation} className="active:opacity-80">
              <Ionicons name="add-outline" size={20} color="#D4FF00" />
            </Pressable>
          </View>
          <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Tambahkan riwayat pendidikan Anda.</Text>
          {education.map((item, index) => (
            <View key={index} className="flex-row gap-4 mt-4">
              <View className="flex-1">
                <Input
                  value={item.sekolah}
                  onChangeText={(t) => setEducation(education.map((x, i) => (i === index ? { ...x, sekolah: t } : x)))}
                  placeholder="Sekolah"
                />
              </View>
              <View className="flex-1">
                <Input
                  value={item.jurusan}
                  onChangeText={(t) => setEducation(education.map((x, i) => (i === index ? { ...x, jurusan: t } : x)))}
                  placeholder="Jurusan"
                />
              </View>
              <View className="w-32">
                <Input
                  value={item.lulus}
                  onChangeText={(t) => setEducation(education.map((x, i) => (i === index ? { ...x, lulus: t } : x)))}
                  placeholder="Tahun lulus"
                  keyboardType="numeric"
                />
              </View>
              <Pressable onPress={() => removeEducation(index)} className="active:opacity-80">
                <Ionicons name="trash-outline" size={20} color="#EF4444" />
              </Pressable>
            </View>
          ))}
        </Card>

        <Button title="Simpan Perubahan" className="mt-10" onPress={handleSave} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
