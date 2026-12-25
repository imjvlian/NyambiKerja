import React from 'react';
import { View, Text, SafeAreaView, StatusBar, KeyboardAvoidingView, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme, useIsDark } from '../store/themeStore';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Link } from 'expo-router';
import { useAuthStore } from '../store/authStore';

type Role = 'job_seeker' | 'employer';

const ROLE_LABELS: Record<Role, string> = {
  job_seeker: 'Pencari Kerja',
  employer: 'Pemberi Kerja',
};

export default function RegisterScreen() {
  const theme = useTheme();
  const isDark = useIsDark();
  const { login } = useAuthStore();
  const [selectedRole, setSelectedRole] = React.useState<Role>('job_seeker');

  const handleRegister = () => {
    const demoUser = {
      id: 'user_' + Date.now(),
      email: 'user@example.com',
      name: 'Pengguna Baru',
      role: selectedRole,
    };
    login(demoUser, 'demo_token_' + Date.now());
  };

  return (
    <SafeAreaView
      className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView behavior="padding" className="flex-1 px-6 justify-center">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="items-center mb-6">
            <Text className="text-5xl font-black text-slate-900 dark:text-white">Buat Akun</Text>
            <Text className="text-base text-slate-500 dark:text-slate-400 mt-2">
              Pilih jenis akun dan daftar
            </Text>
          </View>

          <View className="mb-6">
            <Text className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3">
              Saya mendaftar sebagai
            </Text>
            <View className="flex-row gap-3">
              {(['job_seeker', 'employer'] as Role[]).map((role) => (
                <TouchableOpacity
                  key={role}
                  onPress={() => setSelectedRole(role)}
                  className={[
                    'flex-1 py-4 rounded-lg text-center border',
                    selectedRole === role
                      ? 'border-lime-500 bg-lime-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800',
                  ].filter(Boolean).join(' ')}
                >
                  <Text
                    className={[
                      'text-sm font-semibold',
                      selectedRole === role ? 'text-slate-900' : 'text-slate-500 dark:text-slate-400',
                    ].filter(Boolean).join(' ')}
                  >
                    {ROLE_LABELS[role]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View className="gap-4 mb-6">
            <Input
              label="Nama Lengkap"
              placeholder="Budi Santoso"
              value=""
              onChangeText={() => {}}
            />
            <Input
              label="Email"
              placeholder="email@example.com"
              keyboardType="email-address"
              value=""
              onChangeText={() => {}}
            />
            <Input
              label="Kata Sandi"
              placeholder="••••••••"
              secureTextEntry
              value=""
              onChangeText={() => {}}
            />
            <Input
              label="Nomor Telepon"
              placeholder="08123456789"
              keyboardType="numeric"
              value=""
              onChangeText={() => {}}
            />
            <Button title="Daftar Akun" onPress={handleRegister} className="w-full mb-6" />
          </View>

          <View className="flex-row items-center justify-center gap-1.5">
            <Text className="text-sm text-slate-500 dark:text-slate-400">Sudah punya akun?</Text>
            <Link href="/login">
              <Text className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                Masuk di sini
              </Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

