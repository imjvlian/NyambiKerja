import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { JOB_TYPE_LABELS } from '@/data/mock';
import type { JobType } from '@/types';

const JOB_TYPES: JobType[] = ['full_time', 'part_time', 'freelance', 'contract'];
const CATEGORIES = ['Teknologi', 'Desain', 'Tulisan', 'Administrasi', 'Pemasaran', 'Lainnya'];

export default function PostJobScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [salary, setSalary] = useState('');
  const [jobType, setJobType] = useState<JobType>('full_time');
  const [category, setCategory] = useState('Teknologi');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');

  const onSubmit = () => {
    Alert.alert('Lowongan diposting (demo)', `"${title || 'Lowongan baru'}" tersimpan sebagai contoh. Di versi Supabase, lowongan langsung tampil di pencarian pencari kerja.`, [
      { text: 'Lihat pelamar', onPress: () => router.push('/(employer)/applicants') },
      { text: 'Tutup', style: 'cancel' },
    ]);
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-white dark:bg-slate-900">
      <ScrollView contentContainerClassName="px-5 pb-10 pt-6" keyboardShouldPersistTaps="handled">
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Buat lowongan baru</Text>
        <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Lengkapi detailnya, langsung tampil di aplikasi pencari (demo).</Text>

        <View className="mt-5 gap-4">
          <Input label="Judul lowongan" value={title} onChangeText={setTitle} placeholder="Contoh: Mobile App Developer" />
          <Input label="Nama perusahaan" value={company} onChangeText={setCompany} placeholder="PT Contoh Sejahtera" />
          <Input label="Lokasi" value={location} onChangeText={setLocation} placeholder="Jakarta / Remote" />
          <Input label="Gaji per bulan (Rp)" value={salary} onChangeText={setSalary} placeholder="8000000" keyboardType="numeric" />

          <View>
            <Text className="mb-2 text-sm font-semibold text-slate-600 dark:text-slate-300">Jenis pekerjaan</Text>
            <View className="flex-row flex-wrap gap-2">
              {JOB_TYPES.map((t) => {
                const active = jobType === t;
                return (
                  <Pressable
                    key={t}
                    onPress={() => setJobType(t)}
                    className={`rounded-full px-3.5 py-2 ${active ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}>
                    <Text className={`text-sm font-bold ${active ? 'text-slate-950' : 'text-slate-600 dark:text-slate-200'}`}>
                      {JOB_TYPE_LABELS[t]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View>
            <Text className="mb-2 text-sm font-semibold text-slate-600 dark:text-slate-300">Kategori</Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORIES.map((c) => {
                const active = category === c;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setCategory(c)}
                    className={`rounded-full px-3.5 py-2 ${active ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}>
                    <Text className={`text-sm font-bold ${active ? 'text-slate-950' : 'text-slate-600 dark:text-slate-200'}`}>{c}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Input label="Deskripsi pekerjaan" value={description} onChangeText={setDescription} placeholder="Jelaskan tugas dan tanggung jawab..." multiline numberOfLines={4} />
          <Input label="Deadline (YYYY-MM-DD)" value={deadline} onChangeText={setDeadline} placeholder="2027-01-31" />
        </View>

        <Button title="Posting lowongan" onPress={onSubmit} className="mt-6" />
        <Pressable onPress={() => router.push('/(employer)/post-gig')} className="mt-3 items-center py-2">
          <Text className="font-bold text-primary-700 dark:text-primary">Atau buat task sampingan cepat</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
