import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { Input } from '@/components/ui/Input';
import { useAppStore } from '@/store/useAppStore';
import type { PortfolioMediaKind } from '@/types';

const MEDIA_KINDS: { value: PortfolioMediaKind; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'image', label: 'Gambar', icon: 'image-outline' },
  { value: 'file', label: 'File', icon: 'document-outline' },
  { value: 'link', label: 'Tautan', icon: 'link-outline' },
];

export default function PortfolioUploadScreen() {
  const router = useRouter();
  const addPortfolio = useAppStore((s) => s.addPortfolio);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mediaKind, setMediaKind] = useState<PortfolioMediaKind>('link');
  const [url, setUrl] = useState('');

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Judul diperlukan', 'Silakan masukkan judul portofolio.');
      return;
    }
    if (!url.trim()) {
      Alert.alert('URL / file diperlukan', 'Silakan masukkan tautan atau path file.');
      return;
    }

    addPortfolio({
      title: title.trim(),
      description: description.trim(),
      mediaKind,
      url: url.trim(),
    });

    Alert.alert('Berhasil', 'Portofolio Anda telah ditambahkan.');
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView contentContainerClassName="px-5 pb-10 pt-6" keyboardShouldPersistTaps="handled">
        <ScreenHeading title="Tambah portofolio" />
        <Text className="mt-1 text-sm text-slate-500 dark:text-slate-400">Bagikan hasil kerja Anda untuk ditampilkan di profil.</Text>

        <View className="mt-4 gap-4">
          <Input label="Judul portofolio" value={title} onChangeText={setTitle} placeholder="Contoh: Desain Logo Perusahaan X" />
          <Input label="Deskripsi" value={description} onChangeText={setDescription} placeholder="Ceritakan singkat tentang hasil pekerjaan ini..." multiline numberOfLines={3} />
        </View>

        <Card className="mt-6 gap-3 p-5">
          <Text className="font-bold text-slate-900 dark:text-white text-lg">Jenis media</Text>
          <View className="flex-row gap-2">
            {MEDIA_KINDS.map((kind) => (
              <Pressable
                key={kind.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: mediaKind === kind.value }}
                onPress={() => setMediaKind(kind.value)}
                className={`flex-1 items-center justify-center rounded-xl px-1 py-3 border ${
                  mediaKind === kind.value
                    ? 'bg-primary border-primary'
                    : 'border-slate-200 dark:border-slate-700'
                }`}>
                <Ionicons name={kind.icon} size={20} color={mediaKind === kind.value ? '#020617' : '#8492A6'} />
                <Text className={`mt-1 text-sm font-semibold ${mediaKind === kind.value ? 'text-slate-950' : 'text-slate-700 dark:text-slate-200'}`}>{kind.label}</Text>
              </Pressable>
            ))}
          </View>

          <Input
            label={mediaKind === 'link' ? 'Tautan Portofolio' : mediaKind === 'file' ? 'Path File' : 'URL Gambar'}
            value={url}
            onChangeText={setUrl}
            placeholder={mediaKind === 'link' ? 'https://contoh.com/portofolio' : 'Masukkan path file atau URL'}
          />
        </Card>

        <Button title="Simpan Portofolio" className="mt-8" onPress={handleSave} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
