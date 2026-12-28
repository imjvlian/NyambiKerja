import * as ImagePicker from 'expo-image-picker';
import { getDocumentAsync } from 'expo-document-picker';
import { File } from 'expo-file-system';
import { discardImage, uploadImage, uploadPdf } from '@/lib/media';
import { useProfileSave } from '@/hooks/useProfileSave';
import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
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
  const owner = useAppStore(s => s.user?.authId);
  const { commit } = useProfileSave();
  const [busy, setBusy] = useState(false);
  const [filename, setFilename] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mediaKind, setMediaKind] = useState<PortfolioMediaKind>('link');
  const [url, setUrl] = useState('');

  async function pick() {
    try {
      if (mediaKind === 'image') {
        const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
        if (!result.canceled) setUrl(result.assets[0].uri);
      } else {
        const result = await getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
        if (!result.canceled) {
          setUrl(result.assets[0].uri);
          setFilename(result.assets[0].name);
        }
      }
    } catch {
      Alert.alert('Berkas tidak dapat dibuka.');
    }
  }

  async function handleSave() {
    if (busy) return;
    if (!title.trim() || !url.trim()) return Alert.alert('Lengkapi judul dan media karya.');
    if (mediaKind === 'link' && !/^https:\/\/[^\s/]+/i.test(url.trim())) return Alert.alert('Gunakan tautan HTTPS.');
    setBusy(true);
    const now = Date.now();
    let imageId: string | undefined;
    try {
      let remote = url.trim();
      if (owner && mediaKind === 'image') {
        const uploaded = await uploadImage(owner, url, 'portfolio');
        imageId = uploaded.id;
        remote = uploaded.url!;
      } else if (owner && mediaKind === 'file') {
        const file = new File(url);
        await uploadPdf(owner, 'portfolio', file, { name: filename, savedAt: now, size: file.size });
        remote = filename;
      }
      const item = { id: 'portfolio-' + now, title: title.trim(), description: description.trim(),
        mediaKind, url: remote, createdAt: new Date(now).toISOString() };
      if (await commit({ portfolios: [item, ...useAppStore.getState().portfolios] })) router.back();
      else if (owner && imageId) await discardImage(owner, 'portfolio', imageId);
    } catch {
      Alert.alert('Karya belum tersimpan', 'Periksa koneksi dan gunakan gambar atau PDF maksimal 5 MB.');
    } finally {
      setBusy(false);
    }
  }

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
                disabled={busy} onPress={() => { setMediaKind(kind.value); setUrl(''); setFilename(''); }}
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

          {mediaKind === 'link' ? (
            <Input label="Tautan portofolio" value={url} onChangeText={setUrl} placeholder="https://contoh.id/karya" />
          ) : (
            <>
              {mediaKind === 'image' && !!url && <Image source={{ uri: url }} className="h-44 w-full rounded-xl" resizeMode="contain" />}
              <Text className="text-sm text-slate-500 dark:text-slate-300">
                {mediaKind === 'image' ? 'Gambar akan memiliki tautan publik. JPG, PNG, WebP hingga 5 MB.' : filename || 'PDF privat hingga 5 MB.'}
              </Text>
              <Button title={mediaKind === 'image' ? 'Pilih gambar' : 'Pilih PDF'} disabled={busy} onPress={pick} variant="outline" />
            </>
          )}
        </Card>

        <Button disabled={busy} title={busy ? 'Menyimpan…' : 'Simpan portofolio'} className="mt-8" onPress={handleSave} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
