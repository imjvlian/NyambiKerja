import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useAppStore } from '@/store/useAppStore';
import type { UserRole } from '@/types';

const ROLES: { value: UserRole; label: string; hint: string }[] = [
  { value: 'job_seeker', label: 'Pencari Kerja', hint: 'Cari lowongan & sampingan' },
  { value: 'employer', label: 'Pemberi Kerja', hint: 'Posting lowongan & task' },
];

export default function LoginScreen() {
  const router = useRouter();
  const login = useAppStore((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('job_seeker');

  const onLogin = () => {
    const cleanEmail = email.trim() || 'demo@nyambikerja.id';
    const name = cleanEmail.split('@')[0] || 'Pengguna';
    login({ name, email: cleanEmail, role });
    // Root guard memindahkan ke beranda sesuai role.
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-white dark:bg-slate-900">
      <ScrollView contentContainerClassName="flex-grow px-6 py-8" keyboardShouldPersistTaps="handled">
        <View className="flex-row items-center justify-between">
          <View className="h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <Text className="text-lg font-black text-slate-950">NK</Text>
          </View>
          <ThemeToggle />
        </View>

        <Text className="mt-8 text-3xl font-black text-slate-900 dark:text-white">Masuk</Text>
        <Text className="mt-2 text-base text-slate-500 dark:text-slate-300">
          Masuk ke Nyambi Kerja. Mode demo — backend Supabase menyusul.
        </Text>

        <Text className="mb-2 mt-6 text-sm font-semibold text-slate-600 dark:text-slate-300">Saya masuk sebagai</Text>
        <View className="flex-row gap-3">
          {ROLES.map((r) => {
            const active = role === r.value;
            return (
              <Pressable
                key={r.value}
                onPress={() => setRole(r.value)}
                className={`flex-1 rounded-2xl border p-3 ${
                  active
                    ? 'border-primary-600 bg-primary/25 dark:border-primary'
                    : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800'
                }`}>
                <Text className="font-bold text-slate-900 dark:text-white">{r.label}</Text>
                <Text className="mt-1 text-xs text-slate-500 dark:text-slate-300">{r.hint}</Text>
              </Pressable>
            );
          })}
        </View>

        <View className="mt-5 gap-4">
          <Input label="Email" value={email} onChangeText={setEmail} placeholder="email@contoh.id" keyboardType="email-address" />
          <Input label="Kata sandi" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />
        </View>

        <View className="items-end">
          <Pressable onPress={() => router.push('/(auth)/forgot')}>
            <Text className="text-sm font-bold text-primary-700 dark:text-primary">Lupa kata sandi?</Text>
          </Pressable>
        </View>

        <Button title="Masuk" onPress={onLogin} className="mt-4" />

        <View className="mt-6 flex-row items-center justify-center gap-1.5">
          <Text className="text-sm text-slate-500 dark:text-slate-300">Belum punya akun?</Text>
          <Pressable onPress={() => router.push('/(auth)/register')}>
            <Text className="text-sm font-bold text-primary-700 dark:text-primary">Daftar di sini</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
