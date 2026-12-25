import { View, Text, SafeAreaView, StatusBar } from 'react-native';
import { useTheme, useIsDark } from '../store/themeStore';
import { Button } from '../components/ui/Button';
import { Link } from 'expo-router';

export default function RootLayout() {
  const theme = useTheme();
  const isDark = useIsDark();

  return (
    <SafeAreaView
      className={`flex-1 justify-between p-6 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View className="items-center">
        <Text className="text-5xl font-black text-slate-900 dark:text-white mb-2">Nyambi Kerja</Text>
        <Text className="text-base text-slate-500 dark:text-slate-400 text-center mb-10">
          Platform pencarian pekerjaan &amp; sampingan cepat
        </Text>
      </View>
      <View className="gap-3 w-full">
        <Button title="Masuk" onPress={() => {}} variant="primary" className="w-full" />
        <View className="h-1 bg-slate-200 dark:bg-slate-700 my-2" />
        <Button title="Daftar" onPress={() => {}} variant="outline" className="w-full" />
      </View>
    </SafeAreaView>
  );
}

