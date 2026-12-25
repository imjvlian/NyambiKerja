import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, View } from 'react-native';
import { useColorScheme } from 'nativewind';

export default function Index() {
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View className="flex-1 items-center justify-center bg-white px-6 dark:bg-slate-900">
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View className="w-16 h-16 rounded-2xl bg-primary items-center justify-center">
        <Text className="text-2xl font-black text-slate-950">NK</Text>
      </View>
      <Text className="mt-5 text-3xl font-black text-slate-900 dark:text-white">
        Nyambi Kerja
      </Text>
      <Text className="mt-2 text-center text-base text-slate-500 dark:text-slate-400">
        Setup Expo Router + NativeWind berhasil. Tombol di bawah membuktikan dark mode jalan.
      </Text>

      <View className="mt-6 w-full rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
        <Text className="text-sm text-slate-500 dark:text-slate-400">Mode saat ini</Text>
        <Text className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
          {isDark ? 'Gelap' : 'Terang'}
        </Text>
        <Text className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Aksen utama memakai lime #D4FF00 (bg-primary).
        </Text>
      </View>

      <Pressable
        onPress={toggleColorScheme}
        className="mt-6 w-full rounded-xl bg-primary py-4 items-center active:opacity-80"
        accessibilityRole="button"
        accessibilityLabel="Ganti tema gelap terang">
        <Text className="text-base font-bold text-slate-950">
          {isDark ? 'Pindah ke mode terang' : 'Pindah ke mode gelap'}
        </Text>
      </Pressable>
    </View>
  );
}
