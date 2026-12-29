import { goBack } from '@/lib/goBack';
import { useEffect, useRef, useState } from 'react';
import { Alert, Keyboard, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { printToFileAsync } from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { useAppStore } from '@/store/useAppStore';
import { saveResume } from '@/store/saveResume';
import { professionalProfile } from '@/utils/professionalProfile';
import { resumeHtml } from '@/utils/resumeHtml';
import { resumeSize } from '@/utils/resume';
import { usePromo } from '@/hooks/usePromo';
import { CvPromo } from '@/components/CvPromo';

function discard(file?: File) {
  try {
    if (file?.exists) file.delete();
  } catch { /* The OS may already have cleared the cache. */ }
}

export default function CreateResume() {
  const user = useAppStore(s => s.user);
  const skills = useAppStore(s => s.skills);
  const portfolios = useAppStore(s => s.portfolios);
  const [summary, setSummary] = useState('');
  const [contact, setContact] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const promo = usePromo();
  const [navy, setNavy] = useState(false);
  const premium = navy && !!promo.state?.credits;
  const generating = useRef(false);
  const [pdf, setPdf] = useState<{ file: File; pages: number }>();
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => () => discard(pdf?.file), [pdf]);
  if (!user) return null;
  const profile = professionalProfile(user, skills, portfolios);
  const contacts = [user.email, user.phone].filter((v): v is string => !!v?.trim());
  const name = 'CV-' + profile.name.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 50) + '.pdf';
  const sections = [profile.skills.length ? 'Keahlian' : '', ...profile.sections.map(s => s.title)].filter(Boolean);

  const generate = async () => {
    if (generating.current || promo.working) return;
    generating.current = true;
    Keyboard.dismiss();
    setBusy(true);
    let file: File | undefined;
    try {
      const html = resumeHtml(profile, contact, summary, premium);
      // Expo Go on Android can return a print URI outside the project's readable cache.
      const result = await printToFileAsync({ html, width: 595, height: 842, base64: true });
      const printed = new File(result.uri);
      try {
        if (!mounted.current) return;
        file = new File(Paths.cache, name.slice(0, -4) + '-' + Date.now() + '.pdf');
        if (!result.base64) throw new Error('No PDF data');
        file.create();
        await file.write(result.base64, { encoding: 'base64' });
      } finally {
        discard(printed);
      }
      if (!mounted.current) return discard(file);
      if (!file.size) throw new Error('Empty PDF');
      if (premium) {
        if (!await promo.run('export')) {
          discard(file);
          Alert.alert('Kredit CV tidak tersedia', 'Coba lagi atau pilih tema Klasik.');
          return;
        }
        setNavy(false);
      }
      if (!mounted.current || useAppStore.getState().user?.authId !== user.authId) return discard(file);
      setPdf({ file, pages: result.numberOfPages });
    } catch {
      discard(file);
      Alert.alert('PDF gagal dibuat', 'Periksa ruang penyimpanan dan coba lagi.');
    } finally {
      generating.current = false;
      setBusy(false);
    }
  };

  const perform = async (action: 'preview' | 'save' | 'share') => {
    if (!pdf || busy) return;
    setBusy(true);
    try {
      if (!pdf.file.exists) {
        setPdf(undefined);
        return Alert.alert('Buat ulang PDF', 'File sementara sudah dibersihkan.');
      }
      if (action === 'preview') {
        if (!await pdf.file.canPreview()) return Alert.alert('Pembaca PDF tidak tersedia.');
        await pdf.file.preview({ title: name });
      } else if (action === 'share') {
        if (!await Sharing.isAvailableAsync()) return Alert.alert('Berbagi tidak tersedia.');
        await Sharing.shareAsync(pdf.file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
      } else {
        const error = await saveResume(user, pdf.file.uri, name, true);
        if (error) return Alert.alert('CV belum tersimpan', error);
        if (mounted.current) goBack();
      }
    } catch {
      Alert.alert('CV tidak dapat diproses', 'Coba lagi atau buat ulang PDF.');
    } finally {
      setBusy(false);
    }
  };

  const save = () => user.resume
    ? Alert.alert('Ganti CV di profil?', 'Salinan CV sebelumnya di aplikasi akan dihapus.', [
        { text: 'Batal', style: 'cancel' },
        { text: 'Ganti', style: 'destructive', onPress: () => perform('save') },
      ])
    : perform('save');

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-3 px-5 pb-16 pt-6">
        <ScreenHeading title="Buat CV dari profil" />
        <View className="gap-2 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-5">
          <Text className="text-xs font-bold tracking-widest text-lime-800 dark:text-primary">CV   /   PDF A4</Text>
          <Text className="text-2xl font-black text-slate-900 dark:text-white">{profile.name}</Text>
          {!!profile.headline && <Text className="text-slate-600 dark:text-slate-300">{profile.headline}</Text>}
          <Text className="text-sm text-slate-600 dark:text-slate-300">{sections.join('   ·   ') || 'Lengkapi riwayat atau keahlian di Profil.'}</Text>
        </View>
        {pdf ? (
          <>
            <Card className="gap-2">
              <Text className="font-bold text-slate-900 dark:text-white">{name}</Text>
              <Text className="text-sm text-slate-600 dark:text-slate-300">{pdf.pages} halaman · {resumeSize(pdf.file.size)}</Text>
              <Text className="text-sm text-slate-600 dark:text-slate-300">Simpan atau bagikan PDF sebelum keluar.</Text>
              <View className="flex-row gap-2">
                <Button title="Pratinjau" variant="outline" className="flex-1" disabled={busy} onPress={() => perform('preview')} />
                <Button title="Bagikan" variant="outline" className="flex-1" disabled={busy} onPress={() => perform('share')} />
              </View>
            </Card>
            <Button title={user.resume ? 'Ganti CV di profil' : 'Simpan di profil'} onPress={save} disabled={busy} />
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => setPdf(undefined)}
              className="min-h-[44px] items-center justify-center">
              <Text className="font-bold text-lime-800 dark:text-primary">Ubah isi CV</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Input label="Ringkasan profesional (opsional)" multiline numberOfLines={4} value={summary}
              placeholder="Ceritakan pengalaman dan pencapaian Anda" onChangeText={setSummary} />
            <Card>
              <Text className="mb-1 text-base font-bold text-slate-900 dark:text-white">Kontak yang dicantumkan</Text>
              {contacts.map(value => (
                <Pressable key={value} accessibilityRole="checkbox" accessibilityState={{ checked: contact.includes(value) }}
                  disabled={busy} className="min-h-[44px] flex-row items-center gap-2"
                  onPress={() => setContact(contact.includes(value) ? contact.filter(v => v !== value) : [...contact, value])}>
                  <Ionicons name={contact.includes(value) ? 'checkbox' : 'square-outline'} size={21} color="#65A30D" />
                  <Text className="flex-1 text-slate-800 dark:text-slate-100">{value}</Text>
                </Pressable>
              ))}
              <Text className="text-xs text-slate-600 dark:text-slate-300">Hanya kontak yang dipilih akan masuk ke PDF.</Text>
            </Card>
            <CvPromo promo={promo} premium={premium} choose={setNavy} busy={busy} />
            <Button title={busy ? 'Membuat PDF…' : premium ? 'Buat PDF Navy · 1 kredit' : 'Buat PDF'}
              disabled={busy || promo.working || (!sections.length && !summary.trim())} onPress={generate} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
