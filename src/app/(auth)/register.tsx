import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useAppStore } from '@/store/useAppStore';
import type { UserRole } from '@/types';

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'job_seeker', label: 'Pencari Kerja' },
  { value: 'employer', label: 'Pemberi Kerja' },
];

export default function RegisterScreen() {
  const router = useRouter();
  const login = useAppStore((s) => s.login);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('job_seeker');

  const onRegister = () => {
    login({
      name: name.trim() || 'Pengguna Baru',
      email: email.trim() || 'demo@nyambikerja.id',
      role,
    });
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-white dark:bg-slate-900">
      <ScrollView contentContainerClassName="flex-grow px-6 py-8" keyboardShouldPersistTaps="handled">
        <View className="flex-row items-center justify-between">
          <Pressable onPress={() => router.back()} accessibilityLabel="Kembali">
            <Text className="text-base font-bold text-slate-900 dark:text-white">Kembali</Text>
          </Pressable>
          <ThemeToggle />
        </View>

        <Text className="mt-8 text-3xl font-black text-slate-900 dark:text-white">Buat akun</Text>
        <Text className="mt-2 text-base text-slate-500 dark:text-slate-300">
          Pilih jenis akun, lalu lengkapi data. Mode demo lokal.
        </Text>

        <Text className="mb-2 mt-6 text-sm font-semibold text-slate-600 dark:text-slate-300">Saya mendaftar sebagai</Text>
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
              </Pressable>
            );
          })}
        </View>

        <View className="mt-5 gap-4">
          <Input label="Nama lengkap" value={name} onChangeText={setName} placeholder="Nama kamu" />
          <Input label="Email" value={email} onChangeText={setEmail} placeholder="email@contoh.id" keyboardType="email-address" />
          <Input label="Kata sandi" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />
          <Input label="Nomor HP (opsional)" value={phone} onChangeText={setPhone} placeholder="08xxxxxxxxxx" keyboardType="phone-pad" />
        </View>

        <Button title="Daftar" onPress={onRegister} className="mt-6" />

        <View className="mt-6 flex-row items-center justify-center gap-1.5">
          <Text className="text-sm text-slate-500 dark:text-slate-300">Sudah punya akun?</Text>
          <Pressable onPress={() => router.replace('/(auth)/login')}>
            <Text className="text-sm font-bold text-primary-700 dark:text-primary">Masuk di sini</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
