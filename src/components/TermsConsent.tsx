import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { sections } from '@/utils/terms';
import { useAccentColor } from '@/hooks/useAccentColor';
import LegalScreen from './LegalScreen';

export function TermsConsent({ accepted, disabled, onChange }: {
  accepted: boolean;
  disabled: boolean;
  onChange: (value: boolean) => void;
}) {
  const [visible, setVisible] = useState(false);
  const accent = useAccentColor();
  function open() {
    Keyboard.dismiss();
    setVisible(true);
  }
  const close = () => setVisible(false);
  return (
    <View>
      <Pressable accessibilityRole="button" disabled={disabled} onPress={open}
        className="min-h-12 flex-row items-center gap-2 rounded-2xl bg-slate-100 px-3 py-2 dark:bg-slate-800">
        <Ionicons name={accepted ? 'checkmark-circle' : 'document-text-outline'} color={accent} size={22} />
        <Text className="flex-1 text-sm font-bold text-slate-900 dark:text-white">
          {accepted ? 'Syarat & Ketentuan disetujui' : 'Baca dan setujui Syarat & Ketentuan'}
        </Text>
        <Ionicons name="chevron-forward" color={accent} size={18} />
      </Pressable>
      <View className="flex-row flex-wrap items-center justify-between">
        <Pressable accessibilityRole="link" disabled={disabled} onPress={() => router.push('/(legal)/privacy')}
          className="min-h-11 justify-center">
          <Text className="text-sm font-semibold text-lime-800 dark:text-primary">Kebijakan Privasi</Text>
        </Pressable>
        {accepted && <Pressable accessibilityRole="button" disabled={disabled} onPress={() => onChange(false)}
          className="min-h-11 justify-center">
          <Text className="text-sm font-semibold text-slate-600 dark:text-slate-300">Batalkan persetujuan</Text>
        </Pressable>}
      </View>
      {visible && <Modal animationType="slide" visible onRequestClose={close}>
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
          <LegalScreen document="terms" sections={sections} consent={{
            close, accept: () => { onChange(true); close(); },
          }} />
        </SafeAreaView>
      </Modal>}
    </View>
  );
}
