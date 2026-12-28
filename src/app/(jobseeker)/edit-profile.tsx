import { useProfileSave } from '@/hooks/useProfileSave';
import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { useAppStore } from '@/store/useAppStore';
import { validPeriod } from '@/utils/profileHistory';
import { addSkills, readSkills } from '@/utils/skills';
import { SkillEditor } from '@/components/SkillEditor';
import { profileCompletion, profileLabels, type ProfileField } from '@/utils/profileCompletion';

function PeriodFields({ work, start, end, active, onChange }: {
  work?: boolean;
  start: string;
  end: string;
  active?: boolean;
  onChange: (start: string, end: string, active: boolean) => void;
}) {
  return (
    <View>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Input label={work ? 'Tahun mulai' : 'Tahun masuk'} value={start} keyboardType="number-pad"
            placeholder={work ? 'Contoh 2022' : 'Opsional'} onChangeText={t => onChange(t, end, !!active)} />
        </View>
        {!active && <View className="flex-1">
          <Input label={work ? 'Tahun selesai' : 'Tahun lulus'} value={end} keyboardType="number-pad"
            placeholder="Opsional" onChangeText={t => onChange(start, t, false)} />
        </View>}
      </View>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: !!active }}
        onPress={() => onChange(start, end, !active)} className="min-h-[44px] flex-row items-center gap-2">
        <Ionicons name={active ? 'checkbox' : 'square-outline'} size={22} color={active ? '#65A30D' : '#8492A6'} />
        <Text className="flex-1 text-slate-700 dark:text-slate-200">
          {work ? 'Masih bekerja di sini' : 'Masih menempuh pendidikan'}
        </Text>
      </Pressable>
    </View>
  );
}

export default function EditProfileScreen() {
  const { field } = useLocalSearchParams<{ field?: string }>();
  const section = field && Object.hasOwn(profileLabels, field) ? field as ProfileField : 'all';
  const focused = useIsFocused();
  if (!focused && (section === 'skills' || section === 'all')) return null;
  return <ProfileForm key={section} section={section} />;
}

function ProfileForm({ section }: { section: ProfileField | 'all' }) {
  const show = (key: ProfileField) => section === 'all' || section === key;
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const { commit, saving } = useProfileSave();

  const initial = (user?.name ?? 'P').charAt(0).toUpperCase();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [photo, setPhoto] = useState(user?.photo ?? '');
  const [location, setLocation] = useState(() => useAppStore.getState().location);
  const [skills, setSkills] = useState(() => readSkills(useAppStore.getState().skills, user?.skillRatings));
  const [pendingSkills, setPendingSkills] = useState('');
  const [noExperience, setNoExperience] = useState(user?.noExperience ?? false);
  const [experience, setExperience] = useState(user?.experience ?? []);
  const [education, setEducation] = useState(() => user?.education?.length
    ? user.education
    : section === 'education' ? [{ sekolah: '', jurusan: '', lulus: '' }] : []);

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
      mediaTypes: ['images'],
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

  const handleSave = async () => {
    if (!user) return;
    const nextSkills = addSkills(skills, pendingSkills);
    const draft = {
      name: name.trim(), email: email.trim(), phone: phone.trim() || undefined,
      photo: photo.trim() || undefined, noExperience,
      experience: experience.filter(x => x.jabatan.trim() || x.perusahaan.trim() || x.tahun.trim() || x.selesai?.trim() || x.aktif)
        .map(x => ({ ...x, tahun: x.tahun.trim(), selesai: x.aktif ? '' : x.selesai?.trim() ?? '' })),
      education: education.filter(x => x.sekolah.trim() || x.jurusan.trim() || x.lulus.trim() || x.mulai?.trim() || x.aktif)
        .map(x => ({ ...x, mulai: x.mulai?.trim() ?? '', lulus: x.aktif ? '' : x.lulus.trim() })),
    };
    const { fields } = profileCompletion({ ...user, ...draft }, nextSkills.map(item => item.name));
    const valid = (key: ProfileField) => fields.some((item) => item.key === key && item.complete);
    if (show('name') && !valid('name')) return Alert.alert('Isi nama lengkap Anda.');
    if (show('email') && !valid('email')) return Alert.alert('Periksa kembali alamat email Anda.');
    if (show('phone') && draft.phone && !valid('phone')) return Alert.alert('Nomor HP harus berisi 8 hingga 15 digit.');
    if (show('education') && draft.education.some((item) => !item.sekolah.trim())) {
      return Alert.alert('Isi nama sekolah atau perguruan tinggi.');
    }
    if ((show('education') && draft.education.some(x => !validPeriod(x.mulai, x.lulus))) ||
        (show('experience') && draft.experience.some(x => !validPeriod(x.tahun, x.selesai)))) {
      return Alert.alert('Periksa tahun riwayat', 'Gunakan empat digit dari 1900 hingga tahun ini. Tahun akhir tidak boleh mendahului tahun mulai.');
    }
    if (show('experience') && draft.experience.some((item) =>
      !item.jabatan.trim() || !item.perusahaan.trim() || !/^\d{4}$/.test(item.tahun.trim()))) {
      return Alert.alert('Lengkapi pengalaman kerja', 'Isi jabatan, perusahaan, dan tahun dalam empat digit.');
    }
    const fieldsToSave = section === 'all' ? { ...draft, location: location.trim() || 'Jakarta' }
      : section === 'experience' ? { experience: draft.experience, noExperience }
        : section === 'skills' ? {} : { [section]: draft[section] };
    if (await commit({ ...fieldsToSave, ...(show('skills') && { skillRatings: nextSkills }) })) router.back();
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView contentContainerClassName="px-5 pb-10 pt-6" keyboardShouldPersistTaps="handled">
        <ScreenHeading title={section === 'all' ? 'Edit profil' : profileLabels[section]} />
        {show('photo') && user?.authId && <Text className="mb-2 text-sm text-slate-500 dark:text-slate-300">Foto profil dapat dilihat melalui tautan publik. Maksimal 5 MB.</Text>}
        {show('photo') && (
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
        )}

        {['all', 'name', 'email', 'phone', 'skills'].includes(section) && (
          <View className="mt-5 gap-4">
            {show('name') && <Input label="Nama lengkap" value={name} onChangeText={setName} placeholder="Nama lengkap Anda" />}
            {show('email') && user?.authId && <Text className="text-sm font-semibold text-slate-600 dark:text-slate-300">Email terverifikasi · {user.email}</Text>}
            {show('email') && !user?.authId && <Input label="Email" value={email} onChangeText={setEmail} placeholder="email@contoh.id" keyboardType="email-address" />}
            {show('phone') && <Input label="Nomor HP" value={phone} onChangeText={setPhone} placeholder="08xxxxxxxxxx" keyboardType="phone-pad" />}
            {section === 'all' && <Input label="Kota / lokasi" value={location} onChangeText={setLocation} placeholder="Jakarta" />}
            {show('skills') && <SkillEditor skills={skills} onChange={setSkills}
              pending={pendingSkills} onPending={setPendingSkills} />}
          </View>
        )}

        {show('experience') && <Card className="mt-5 gap-2">
          <View className="flex-row justify-between items-center gap-2">
            <Text className="flex-1 font-bold text-slate-900 dark:text-white text-base">
              {section === 'all' ? 'Pengalaman kerja' : 'Riwayat pekerjaan'}
            </Text>
            {!noExperience && <Pressable accessibilityRole="button" onPress={addExperience} className="min-h-[44px] flex-row items-center gap-1 px-1">
              <Text className="font-bold text-lime-800 dark:text-primary">+ Tambah</Text>
            </Pressable>}
          </View>
          {!experience.length && (
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: noExperience }}
              onPress={() => setNoExperience(!noExperience)} className="min-h-[44px] flex-row items-center gap-2">
              <Ionicons name={noExperience ? 'checkbox' : 'square-outline'} size={22}
                color={noExperience ? '#65A30D' : '#8492A6'} />
              <Text className="flex-1 text-sm text-slate-700 dark:text-slate-200">Belum pernah bekerja</Text>
            </Pressable>
          )}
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
              <PeriodFields work start={item.tahun} end={item.selesai ?? ''} active={item.aktif}
                onChange={(tahun, selesai, aktif) => setExperience(experience.map((x, i) =>
                  i === index ? { ...x, tahun, selesai, aktif } : x))} />
              <Pressable accessibilityRole="button" onPress={() => removeExperience(index)} className="min-h-[44px] self-end flex-row items-center gap-1">
                <Ionicons name="trash-outline" size={17} color="#EF4444" />
                <Text className="font-semibold text-red-700 dark:text-red-400">Hapus</Text>
              </Pressable>
            </View>
          ))}
        </Card>}

        {show('education') && <Card className="mt-3 gap-2">
          <View className="flex-row justify-between items-center gap-2">
            <Text className="flex-1 font-bold text-slate-900 dark:text-white text-base">
              {section === 'all' ? 'Pendidikan' : 'Riwayat pendidikan'}
            </Text>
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
              <Input label="Jurusan (opsional)"
                value={item.jurusan}
                onChangeText={(t) => setEducation(education.map((x, i) => (i === index ? { ...x, jurusan: t } : x)))}
                placeholder="Jurusan"
              />
              <PeriodFields start={item.mulai ?? ''} end={item.lulus} active={item.aktif}
                onChange={(mulai, lulus, aktif) => setEducation(education.map((x, i) =>
                  i === index ? { ...x, mulai, lulus, aktif } : x))} />
              <Pressable accessibilityRole="button" onPress={() => removeEducation(index)} className="min-h-[44px] self-end flex-row items-center gap-1">
                <Ionicons name="trash-outline" size={17} color="#EF4444" />
                <Text className="font-semibold text-red-700 dark:text-red-400">Hapus</Text>
              </Pressable>
            </View>
          ))}
        </Card>}

        <Button disabled={saving} title={saving ? 'Menyimpan…' : 'Simpan perubahan'} className="mt-5" onPress={handleSave} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
