import React from 'react';
import { View, Text, SafeAreaView, StatusBar, KeyboardAvoidingView, ScrollView, TouchableOpacity } from 'react-native';
import { useIsDark } from '../../store/themeStore';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

const PLATFORMS = [
  { value: 'instagram', label: 'Instagram', icon: '📸' },
  { value: 'google_maps', label: 'Google Maps', icon: '🗺️' },
  { value: 'tiktok', label: 'TikTok', icon: '🎵' },
  { value: 'youtube', label: 'YouTube', icon: '▶️' },
  { value: 'other', label: 'Lainnya', icon: '📋' },
];

export default function PostGigScreen() {
  const isDark = useIsDark();
  const [selectedPlatform, setSelectedPlatform] = React.useState<string>('instagram');

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900 dark' : 'bg-white'}`}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 4, paddingBottom: 16 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="mt-2 mb-5">
            <Text className="text-3xl font-black text-slate-900 dark:text-white mb-1">
              Buat Task Sampingan
            </Text>
            <Text className="text-sm text-slate-500 dark:text-slate-400">
              Buat task cepat untuk pencari kerja
            </Text>
          </View>

          <View className="gap-4 mb-6">
            <Input
              label="Judul Task"
              placeholder="Follow Instagram & Like Posting"
              value=""
              onChangeText={() => {}}
            />
            <Input
              label="Deskripsi Task"
              placeholder="Jelaskan apa yang harus dilakukan..."
              value=""
              onChangeText={() => {}}
            />

            <View className="mb-2">
              <Text className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Platform
              </Text>
              <View className="flex-row flex-wrap gap-2.5">
                {PLATFORMS.map((p) => (
                  <TouchableOpacity
                    key={p.value}
                    onPress={() => setSelectedPlatform(p.value)}
                    className={[
                      'flex-row items-center gap-1.5 px-3 py-2.5 rounded-lg border text-center',
                      selectedPlatform === p.value
                        ? 'border-lime-500 bg-lime-500/20'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800',
                    ].filter(Boolean).join(' ')}
                  >
                    <Text className="text-lg">{p.icon}</Text>
                    <Text
                      className={[
                        'text-sm font-semibold',
                        selectedPlatform === p.value ? 'text-slate-900' : 'text-slate-500 dark:text-slate-400',
                      ].filter(Boolean).join(' ')}
                    >
                      {p.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <Input
              label="Reward per Task (Rp)"
              placeholder="2.500"
              keyboardType="numeric"
              value=""
              onChangeText={() => {}}
            />
            <Input
              label="Kuota Task"
              placeholder="100"
              keyboardType="numeric"
              value=""
              onChangeText={() => {}}
            />
            <Input
              label="Lokasi (opsional)"
              placeholder="Jakarta, ID"
              value=""
              onChangeText={() => {}}
            />
            <Input
              label="Bukti yang Dibutuhkan"
              placeholder="Screenshot / Link"
              value=""
              onChangeText={() => {}}
            />
          </View>

          <Button title="Publish Task" onPress={() => {}} className="w-full mt-2 bg-lime-500" />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

