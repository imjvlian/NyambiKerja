import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-white dark:bg-slate-900">
      <ScrollView contentContainerClassName="flex-grow px-6 py-8" keyboardShouldPersistTaps="handled">
        <View className="flex-row items-center justify-between">
          <Pressable onPress={() => router.back()}>
            <Text className="font-bold text-slate-900 dark:text-white">Kembali</Text>
          </Pressable>
          <ThemeToggle />
        </View>

        <Text className="mt-10 text-3xl font-black text-slate-900 dark:text-white">Lupa kata sandi?</Text>
        <Text className="mt-2 text-base text-slate-500 dark:text-slate-300">
          Masukkan email terdaftar, kami kirim tautan atur ulang (demo — belum terhubung Supabase).
        </Text>

        <View className="mt-6">
          <Input label="Email" value={email} onChangeText={setEmail} placeholder="email@contoh.id" keyboardType="email-address" />
        </View>

        <Button
          title="Kirim tautan"
          className="mt-6"
          onPress={() =>
            Alert.alert('Tautan terkirim (demo)', email.trim() ? `Cek inbox ${email.trim()} untuk atur ulang kata sandi.` : 'Isi email dulu ya.', [
              { text: 'Ke login', onPress: () => router.replace('/(auth)/login') },
            ])
          }
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
