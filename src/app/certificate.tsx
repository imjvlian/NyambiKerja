import { useProfileSave } from '@/hooks/useProfileSave';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { useAppStore } from '@/store/useAppStore';
import { certificateError, formatMonth, saveCertificate, validCredentialUrl } from '@/utils/certificates';

export default function CertificateScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const certificates = useAppStore(s => s.user?.certificates) ?? [];
  const { commit, saving } = useProfileSave();
  const existing = certificates.find(x => x.id === id);
  const [draft, setDraft] = useState(() => existing ?? {
    id: String(Date.now()), name: '', issuer: '', issued: '', expires: '', credentialId: '', url: '',
  });
  const url = draft.url.trim();

  async function save() {
    const item = {
      ...draft, name: draft.name.trim(),
      issuer: draft.issuer.trim(), credentialId: draft.credentialId.trim(), url,
    };
    const error = certificateError(item);
    if (error) return Alert.alert('Periksa data', error);
    if (await commit({ certificates: saveCertificate(certificates, item) })) router.back();
  }

  function remove() {
    Alert.alert('Hapus dari profil?', draft.name, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: async () => {
        if (await commit({ certificates: certificates.filter(x => x.id !== id) })) router.back();
      } },
    ]);
  }

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView contentContainerClassName="gap-3 px-5 pb-16 pt-6" keyboardShouldPersistTaps="handled">
        <ScreenHeading title="Sertifikat & lisensi" />
        {id && !existing ? <Text className="text-slate-600 dark:text-slate-300">Data tidak ditemukan.</Text> : (
          <>
            <Card className="gap-3">
              <Input label="Nama sertifikat atau lisensi" placeholder="Contoh Sertifikat Barista"
                value={draft.name} onChangeText={name => setDraft({ ...draft, name })} />
              <Input label="Lembaga penerbit" placeholder="Nama lembaga"
                value={draft.issuer} onChangeText={issuer => setDraft({ ...draft, issuer })} />
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Input label="Terbit" placeholder="MM/YYYY" keyboardType="number-pad"
                    value={draft.issued} onChangeText={t => setDraft({ ...draft, issued: formatMonth(t) })} />
                </View>
                <View className="flex-1">
                  <Input label="Berlaku hingga" placeholder="MM/YYYY" keyboardType="number-pad"
                    value={draft.expires} onChangeText={t => setDraft({ ...draft, expires: formatMonth(t) })} />
                </View>
              </View>
              <Text className="text-xs text-slate-600 dark:text-slate-300">Kosongkan akhir masa berlaku jika berlaku seumur hidup.</Text>
            </Card>
            <Card className="gap-3">
              <Input label="ID kredensial (opsional)" placeholder="Nomor sertifikat atau lisensi"
                value={draft.credentialId} onChangeText={credentialId => setDraft({ ...draft, credentialId })} />
              <Input label="Tautan kredensial (opsional)" placeholder="https://"
                value={draft.url} onChangeText={url => setDraft({ ...draft, url })} />
              {validCredentialUrl(url) && (
                <Pressable accessibilityRole="link" className="min-h-[44px] justify-center"
                  onPress={() => Linking.openURL(url).catch(() => Alert.alert('Tautan tidak dapat dibuka.'))}>
                  <Text className="font-bold text-lime-800 dark:text-primary">Buka tautan kredensial ↗</Text>
                </Pressable>
              )}
            </Card>
            <Button title={existing ? 'Simpan perubahan' : 'Simpan'} disabled={saving} onPress={save} />
            {existing && <Pressable accessibilityRole="button" onPress={remove} className="min-h-[44px] items-center justify-center">
              <Text className="font-semibold text-red-700 dark:text-red-400">Hapus dari profil</Text>
            </Pressable>}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
