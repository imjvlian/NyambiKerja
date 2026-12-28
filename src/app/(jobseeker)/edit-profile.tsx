import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { useAppStore } from '@/store/useAppStore';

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
  const [experience, setExperience] = useState(user?.experience ?? []);
  const [education, setEducation] = useState(user?.education ?? []);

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
      experience: experience.filter((item) => item.jabatan.trim() || item.perusahaan.trim() || item.tahun.trim()),
      education: education.filter((item) => item.sekolah.trim() || item.jurusan.trim() || item.lulus.trim()),
    });
    setSkillsStored(skills.split(',').map((s) => s.trim()).filter(Boolean));
    setStoredLocation(location.trim() || 'Jakarta');
    Alert.alert('Profil tersimpan', 'Perubahan profil sudah disimpan di perangkat ini.');
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView contentContainerClassName="px-5 pb-10 pt-6" keyboardShouldPersistTaps="handled">
        <ScreenHeading title="Edit profil" />
        <View className="mt-3 items-center gap-2">
          <Pressable accessibilityRole="button" accessibilityLabel="Ganti foto profil" onPress={handleChangePhoto} className="relative">
            {photo ? (
              <Image
                source={{ uri: photo }}
                className="h-24 w-24 rounded-full border-4 border-white dark:border-slate-800 shadow-xl"
              />
            ) : (
              <View className="h-24 w-24 items-center justify-center rounded-full bg-primary border-4 border-white dark:border-slate-800 shadow-xl">
                <Text className="text-3xl font-black text-slate-950">{initial}</Text>
              </View>
            )}
            <View pointerEvents="none" className="absolute bottom-0 right-0 h-10 w-10 rounded-full bg-primary items-center justify-center shadow-lg border-4 border-white dark:border-slate-950">
              <Ionicons name="camera-outline" size={18} color="#0F172A" />
            </View>
          </Pressable>
          <Text className="text-sm text-slate-500 dark:text-slate-400">Tekan foto untuk mengganti</Text>
        </View>

        <View className="mt-5 gap-4">
          <Input label="Nama lengkap" value={name} onChangeText={setName} placeholder="Nama lengkap Anda" />
          <Input label="Email" value={email} onChangeText={setEmail} placeholder="email@contoh.id" keyboardType="email-address" />
          <Input label="Nomor HP" value={phone} onChangeText={setPhone} placeholder="08xxxxxxxxxx" keyboardType="phone-pad" />
          <Input label="Kota / lokasi" value={location} onChangeText={setLocation} placeholder="Jakarta" />
          <Input label="Keahlian (pisah koma)" value={skills} onChangeText={setSkills} placeholder="React Native, Figma, Excel" />
        </View>

        <Card className="mt-5 gap-2">
          <View className="flex-row justify-between items-center gap-2">
            <Text className="flex-1 font-bold text-slate-900 dark:text-white text-base">Pengalaman Kerja</Text>
            <Pressable accessibilityRole="button" onPress={addExperience} className="min-h-[44px] flex-row items-center gap-1 px-1">
              <Text className="font-bold text-lime-800 dark:text-primary">+ Tambah</Text>
            </Pressable>
          </View>
          {experience.map((item, index) => (
            <View key={index} className="gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
              <Input label="Jabatan"
                value={item.jabatan}
                onChangeText={(t) =>
                  setExperience(experience.map((x, i) => (i === index ? { ...x, jabatan: t } : x)))
                }
                placeholder="Jabatan"
              />
              <Input label="Perusahaan"
                value={item.perusahaan}
                onChangeText={(t) =>
                  setExperience(experience.map((x, i) => (i === index ? { ...x, perusahaan: t } : x)))
                }
                placeholder="Perusahaan"
              />
              <Input label="Tahun"
                value={item.tahun}
                onChangeText={(t) => setExperience(experience.map((x, i) => (i === index ? { ...x, tahun: t } : x)))}
                placeholder="Tahun"
                keyboardType="numeric"
              />
              <Pressable accessibilityRole="button" onPress={() => removeExperience(index)} className="min-h-[44px] self-end flex-row items-center gap-1">
                <Ionicons name="trash-outline" size={17} color="#EF4444" />
                <Text className="font-semibold text-red-700 dark:text-red-400">Hapus</Text>
              </Pressable>
            </View>
          ))}
        </Card>

        <Card className="mt-3 gap-2">
          <View className="flex-row justify-between items-center gap-2">
            <Text className="flex-1 font-bold text-slate-900 dark:text-white text-base">Pendidikan</Text>
            <Pressable accessibilityRole="button" onPress={addEducation} className="min-h-[44px] flex-row items-center gap-1 px-1">
              <Text className="font-bold text-lime-800 dark:text-primary">+ Tambah</Text>
            </Pressable>
          </View>
          {education.map((item, index) => (
            <View key={index} className="gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
              <Input label="Sekolah"
                value={item.sekolah}
                onChangeText={(t) => setEducation(education.map((x, i) => (i === index ? { ...x, sekolah: t } : x)))}
                placeholder="Sekolah"
              />
              <Input label="Jurusan"
                value={item.jurusan}
                onChangeText={(t) => setEducation(education.map((x, i) => (i === index ? { ...x, jurusan: t } : x)))}
                placeholder="Jurusan"
              />
              <Input label="Tahun lulus"
                value={item.lulus}
                onChangeText={(t) => setEducation(education.map((x, i) => (i === index ? { ...x, lulus: t } : x)))}
                placeholder="Tahun lulus"
                keyboardType="numeric"
              />
              <Pressable accessibilityRole="button" onPress={() => removeEducation(index)} className="min-h-[44px] self-end flex-row items-center gap-1">
                <Ionicons name="trash-outline" size={17} color="#EF4444" />
                <Text className="font-semibold text-red-700 dark:text-red-400">Hapus</Text>
              </Pressable>
            </View>
          ))}
        </Card>

        <Button title="Simpan perubahan" className="mt-5" onPress={handleSave} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
