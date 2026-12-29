import { Ionicons } from '@expo/vector-icons';
import { openURL } from 'expo-linking';
import { supportEmail } from '@/utils/privacy';
import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAccentColor } from '@/hooks/useAccentColor';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

type Props = { version?: string };

export const alphaLabel = 'Alpha 02';

export function BetaFeedback({ version }: Props) {
  const [open, setOpen] = useState(false);
  const accent = useAccentColor();
  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)}
        className="min-h-11 flex-row items-center gap-3 active:opacity-60">
        <Ionicons name="chatbox-ellipses-outline" size={20} color={accent} />
        <Text className="flex-1 font-semibold text-slate-800 dark:text-slate-100">Laporkan bug atau beri masukan</Text>
        <Ionicons name="chevron-forward" size={16} color={accent} />
      </Pressable>
      {open && <FeedbackForm version={version} close={() => setOpen(false)} />}
    </>
  );
}

const categories = ['Laporan bug', 'Masukan'] as const;

function FeedbackForm({ version, close }: Props & { close: () => void }) {
  const [category, setCategory] = useState<typeof categories[number]>('Laporan bug');
  const [screen, setScreen] = useState('');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const sharing = useRef(false);
  const insets = useSafeAreaInsets();
  const valid = !!screen.trim() && !!details.trim();
  const title = ['Nyambi Kerja', version, alphaLabel].filter(Boolean).join(' ');

  async function share() {
    if (!valid || sharing.current) return;
    sharing.current = true;
    setBusy(true);
    try {
      const message = [title, category + ' · ' + screen.trim(), '', details.trim()].join('\n');
      const subject = '[' + title + '] ' + category;
      try {
        await openURL('mailto:' + supportEmail + '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(message));
      } catch {
        Alert.alert('Email tidak dapat dibuka', 'Kirim laporan ke ' + supportEmail + ' atau pilih aplikasi lain.', [
          { text: 'Batal', style: 'cancel' },
          { text: 'Bagikan', onPress: () => void Share.share({ title, message })
            .catch(() => Alert.alert('Belum bisa berbagi')) },
        ]);
      }
    } catch {
      Alert.alert('Belum bisa berbagi', 'Coba lagi atau salin teks secara manual.');
    } finally {
      sharing.current = false;
      setBusy(false);
    }
  }

  return (
    <Modal transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-end bg-black/50" style={{ paddingTop: insets.top + 16 }}>
        <ScrollView keyboardShouldPersistTaps="handled" className="grow-0 rounded-t-3xl bg-white dark:bg-slate-900"
          contentContainerClassName="gap-4 p-5" contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}>
          <Text accessibilityRole="header" className="text-xl font-black text-slate-900 dark:text-white">{title}</Text>
          <View className="flex-row gap-2">
            {categories.map(item => (
              <Pressable key={item} accessibilityRole="radio" accessibilityState={{ checked: category === item }}
                onPress={() => setCategory(item)} className={'min-h-12 flex-1 items-center justify-center rounded-xl px-2 ' +
                  (category === item ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800')}>
                <Text className={'text-center font-bold ' + (category === item ? 'text-slate-950' : 'text-slate-700 dark:text-white')}>{item}</Text>
              </Pressable>
            ))}
          </View>
          <Input label="Halaman atau fitur" placeholder="Dompet" value={screen} onChangeText={setScreen} maxLength={80} />
          <Input label={category === 'Laporan bug' ? 'Apa yang terjadi?' : 'Apa yang bisa diperbaiki?'}
            placeholder={category === 'Laporan bug' ? 'Tuliskan langkah, hasil, dan harapan Anda' : 'Tuliskan saran Anda'}
            value={details} onChangeText={setDetails} maxLength={1200} multiline numberOfLines={4} />
          <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">
            Tujuan email {supportEmail}. Hindari data pribadi, sandi, dan OTP.
          </Text>
          <Button title="Buka draf email" disabled={!valid || busy} onPress={share} />
          <Button title="Tutup" variant="outline" onPress={close} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
