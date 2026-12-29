import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { goBack } from '@/lib/goBack';
import { getSupabase } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';
import { authMessage, changePassword } from '@/utils/auth';

export default function ChangePasswordScreen() {
  const account = useAppStore(s => s.user?.authId);
  return account ? <PasswordForm key={account} owner={account} /> : null;
}

function PasswordForm({ owner }: { owner: string }) {
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const locked = useRef(false);
  const focused = useRef(false);

  function clearFields() {
    setCurrent('');
    setPassword('');
    setConfirmation('');
  }

  useFocusEffect(useCallback(() => {
    focused.current = true;
    return () => {
      focused.current = false;
      clearFields();
      setError('');
    };
  }, []));

  async function save() {
    if (locked.current) return;
    locked.current = true;
    Keyboard.dismiss();
    setBusy(true);
    setError('');
    try {
      const message = await changePassword(getSupabase(), owner, current, password, confirmation);
      if (!focused.current || useAppStore.getState().user?.authId !== owner) return;
      if (message) return setError(message);
      clearFields();
      setDone(true);
    } catch (cause) {
      if (focused.current) setError(authMessage(cause));
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerClassName="gap-4 px-5 pb-16 pt-6">
        <ScreenHeading title="Ubah kata sandi" />
        {done ? (
          <Card className="gap-4">
            <Text accessibilityLiveRegion="polite" className="text-base font-bold text-slate-900 dark:text-white">
              Kata sandi diperbarui
            </Text>
            <Button title="Selesai" onPress={goBack} />
          </Card>
        ) : (
          <Card className="gap-4">
            <View className="gap-4" pointerEvents={busy ? 'none' : 'auto'}>
              <Input label="Kata sandi saat ini" secureTextEntry autoComplete="current-password"
                value={current} onChangeText={value => { setCurrent(value); setError(''); }} />
              <Input label="Kata sandi baru" placeholder="Minimal 8 karakter" secureTextEntry autoComplete="new-password"
                value={password} onChangeText={value => { setPassword(value); setError(''); }} />
              <Input label="Konfirmasi kata sandi baru" placeholder="Ulangi kata sandi baru" secureTextEntry autoComplete="new-password"
                value={confirmation} onChangeText={value => { setConfirmation(value); setError(''); }} />
            </View>
            {!!error && <Text accessibilityRole="alert" className="font-semibold text-red-700 dark:text-red-300">{error}</Text>}
            <Button title={busy ? 'Menyimpan…' : 'Simpan perubahan'} disabled={busy} onPress={() => void save()} />
          </Card>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
