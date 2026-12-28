import { deletePdf, ensureResume, patchProfile } from '@/lib/media';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getDocumentAsync } from 'expo-document-picker';
import { useAppStore } from '@/store/useAppStore';
import { removeResume } from '@/utils/resumeFile';
import { saveResume } from '@/store/saveResume';
import { resumeSize } from '@/utils/resume';

export function ProfileResume({ accent }: { accent: string }) {
  const router = useRouter();
  const user = useAppStore(s => s.user);
  const updateProfile = useAppStore(s => s.updateProfile);
  const resume = user?.resume;
  const [busy, setBusy] = useState(false);

  async function pick() {
    if (!user || busy) return;
    setBusy(true);
    try {
      const result = await getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
      if (result.canceled) return;
      const { uri, name } = result.assets[0];
      const error = await saveResume(user, uri, name);
      if (error) Alert.alert('CV tidak dapat disimpan', error);
    } catch {
      Alert.alert('CV tidak dapat disimpan', 'Periksa file dan ruang penyimpanan perangkat, lalu coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  async function preview() {
    if (!resume || busy) return;
    setBusy(true);
    try {
      const file = await ensureResume(user?.authId, resume);
      if (!file.exists) return Alert.alert('CV tidak ditemukan', 'Pilih Ganti untuk memuat ulang CV.');
      if (!await file.canPreview()) return Alert.alert('Pembaca PDF tidak tersedia di perangkat ini.');
      await file.preview({ title: resume.name });
    } catch {
      Alert.alert('CV tidak dapat dibuka', 'Pastikan dokumen PDF dapat dibaca.');
    } finally {
      setBusy(false);
    }
  }

  function confirmDelete() {
    Alert.alert('Hapus CV dari profil?', 'File asli tetap tersedia di perangkat Anda.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: async () => {
        if (useAppStore.getState().user !== user) return;
        setBusy(true);
        try {
          if (user?.authId && resume) {
            await patchProfile(user.authId, { resume: undefined });
            await deletePdf(user.authId, 'cv', resume.savedAt);
          }
          if (useAppStore.getState().user !== user) return;
          removeResume(resume, user?.authId);
          updateProfile({ resume: undefined });
        } catch {
          Alert.alert('CV belum terhapus', 'Silakan coba lagi.');
        } finally {
          setBusy(false);
        }
      } },
    ]);
  }

  return (
    <View className="mt-4">
      <View className="flex-row items-center justify-between">
        <Text className="flex-1 text-lg font-bold text-slate-900 dark:text-white">CV saya</Text>
        <Pressable accessibilityRole="button" disabled={busy} onPress={() => router.push('/create-resume')}
          className="mr-4 min-h-[44px] flex-row items-center gap-1">
          <Ionicons name="create-outline" size={17} color={accent} />
          <Text className="font-bold text-lime-800 dark:text-primary">Buat CV</Text>
        </Pressable>
        <Pressable accessibilityRole="button" disabled={busy} onPress={pick}
          className="min-h-[44px] flex-row items-center gap-1">
          <Ionicons name={resume ? 'swap-horizontal' : 'cloud-upload-outline'} size={17} color={accent} />
          <Text className="font-bold text-lime-800 dark:text-primary">{busy ? 'Memproses…' : resume ? 'Ganti' : 'Pilih PDF'}</Text>
        </Pressable>
      </View>
      {resume ? (
        <View className="flex-row items-center rounded-2xl border border-slate-200 bg-white pl-3 pr-1 dark:border-slate-800 dark:bg-slate-900">
          <Pressable accessibilityRole="button" accessibilityLabel={'Buka CV ' + resume.name}
            disabled={busy} onPress={preview} className="flex-1 flex-row items-center gap-3 py-3">
            <Ionicons name="document-text-outline" size={24} color={accent} />
            <View className="flex-1 gap-1">
              <Text numberOfLines={1} ellipsizeMode="middle" className="font-bold text-slate-900 dark:text-white">{resume.name}</Text>
              <Text className="text-xs text-slate-600 dark:text-slate-300">
                {resumeSize(resume.size)} · {new Date(resume.savedAt).toLocaleDateString('id-ID')} · Buka PDF
              </Text>
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Hapus CV" onPress={confirmDelete} disabled={busy}
            className="h-11 w-11 items-center justify-center">
            <Ionicons name="trash-outline" size={19} color="#EF4444" />
          </Pressable>
        </View>
      ) : (
        <Pressable accessibilityRole="button" onPress={pick} disabled={busy}
          className="flex-row items-center gap-3 rounded-2xl border border-dashed border-slate-300 p-4 dark:border-slate-700">
          <Ionicons name="document-text-outline" size={24} color="#8492A6" />
          <Text className="flex-1 text-sm text-slate-600 dark:text-slate-300">Simpan satu CV di perangkat ini · Maks. 5 MB</Text>
        </Pressable>
      )}
    </View>
  );
}
