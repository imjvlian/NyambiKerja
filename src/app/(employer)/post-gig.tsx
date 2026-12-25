import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { GigPlatform } from '@/types';

const PLATFORMS: { value: GigPlatform; label: string }[] = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'google_maps', label: 'Google Maps' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'other', label: 'Lainnya' },
];

export default function PostGigScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [platform, setPlatform] = useState<GigPlatform>('instagram');
  const [reward, setReward] = useState('');
  const [quota, setQuota] = useState('');
  const [proof, setProof] = useState('Tangkapan layar');

  const onSubmit = () => {
    Alert.alert('Tugas Diterbitkan', `"${title || 'Tugas baru'}" telah diterbitkan dan tampil di daftar pekerjaan sampingan.`, [
      { text: 'Ke verifikasi', onPress: () => router.push('/(employer)/verify') },
      { text: 'Tutup', style: 'cancel' },
    ]);
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView contentContainerClassName="px-5 pb-10 pt-6" keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()}>
          <Text className="font-bold text-primary-700 dark:text-primary">Kembali</Text>
        </Pressable>
        <Text className="mt-3 text-2xl font-black text-slate-900 dark:text-white">Buat Tugas Sampingan</Text>
        <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">Tugas mikro sekali pengerjaan: mengikuti, mengulas, menyukai, dan survei.</Text>

        <View className="mt-5 gap-4">
          <Input label="Judul task" value={title} onChangeText={setTitle} placeholder="Contoh: Follow Instagram & like 3 postingan" />
          <Input label="Deskripsi & langkah" value={description} onChangeText={setDescription} placeholder="Jelaskan langkahnya singkat saja..." multiline numberOfLines={3} />

          <View>
            <Text className="mb-2 text-sm font-semibold text-slate-600 dark:text-slate-300">Platform</Text>
            <View className="flex-row flex-wrap gap-2">
              {PLATFORMS.map((p) => {
                const active = platform === p.value;
                return (
                  <Pressable
                    key={p.value}
                    onPress={() => setPlatform(p.value)}
                    className={`rounded-full px-3.5 py-2 ${active ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}>
                    <Text className={`text-sm font-bold ${active ? 'text-slate-950' : 'text-slate-600 dark:text-slate-200'}`}>{p.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Input label="Imbalan per tugas (Rp)" value={reward} onChangeText={setReward} placeholder="2500" keyboardType="numeric" />
          <Input label="Kuota pengerjaan" value={quota} onChangeText={setQuota} placeholder="100" keyboardType="numeric" />
          <Input label="Bukti yang diminta" value={proof} onChangeText={setProof} placeholder="Tangkapan layar / Tautan" />
        </View>

        <Button title="Terbitkan task" onPress={onSubmit} className="mt-6" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
