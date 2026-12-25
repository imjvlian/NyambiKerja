import { View, Text, SafeAreaView, StatusBar, KeyboardAvoidingView, ScrollView } from 'react-native';
import { useTheme, useIsDark } from '../store/themeStore';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Link } from 'expo-router';
import { useAuthStore } from '../store/authStore';

export default function LoginScreen() {
  const theme = useTheme();
  const isDark = useIsDark();
  const { login } = useAuthStore();

  const handleLogin = () => {
    const demoUser = {
      id: 'user_1',
      email: 'user@example.com',
      name: 'Pengguna Demo',
      role: 'job_seeker' as const,
    };
    login(demoUser, 'demo_token_123');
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
          <View className="items-center mb-8">
            <Text className="text-5xl font-black text-slate-900 dark:text-white">Selamat datang</Text>
            <Text className="text-base text-slate-500 dark:text-slate-400 mt-2">
              Masuk ke akun Nyambi Kerja
            </Text>
          </View>

          <View className="gap-4">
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
            <View className="items-end mb-5">
              <Link href="/settings">
                <Text className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  Lupa kata sandi?
                </Text>
              </Link>
            </View>
            <Button title="Masuk" onPress={handleLogin} className="w-full mt-2" />
          </View>

          <View className="flex-row items-center gap-3 my-6">
            <View className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
            <Text className="text-sm font-medium text-slate-400">atau</Text>
            <View className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
          </View>

          <View className="flex-row items-center justify-center gap-1.5">
            <Text className="text-sm text-slate-500 dark:text-slate-400">Belum punya akun?</Text>
            <Link href="/register">
              <Text className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                Daftar di sini
              </Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

