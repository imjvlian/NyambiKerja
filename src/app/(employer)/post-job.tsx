import React from 'react';
import { View, Text, SafeAreaView, StatusBar, KeyboardAvoidingView, ScrollView, TouchableOpacity } from 'react-native';
import { useIsDark } from '../../store/themeStore';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

const JOB_TYPES = [
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'contract', label: 'Contract' },
];

const CATEGORIES = [
  'Teknologi',
  'Desain',
  'Tulisan',
  'Pemasaran',
  'Penjualan',
  'Lainnya',
];

export default function PostJobScreen() {
  const isDark = useIsDark();
  const [selectedJobType, setSelectedJobType] = React.useState<string>('full_time');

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
              Buat Lowongan Baru
            </Text>
            <Text className="text-sm text-slate-500 dark:text-slate-400">
              Isi detail lowongan pekerjaan
            </Text>
          </View>

          <View className="gap-4 mb-6">
            <Input
              label="Judul Lowongan"
              placeholder="Mobile App Developer"
              value=""
              onChangeText={() => {}}
            />
            <Input
              label="Perusahaan"
              placeholder="TechSolusi Indonesia"
              value=""
              onChangeText={() => {}}
            />
            <Input
              label="Lokasi"
              placeholder="Jakarta, ID"
              value=""
              onChangeText={() => {}}
            />
            <Input
              label="Gaji (per bulan)"
              placeholder="8.000.000"
              keyboardType="numeric"
              value=""
              onChangeText={() => {}}
            />

            <View className="mb-2">
              <Text className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Jenis Pekerjaan
              </Text>
              <View className="flex-row flex-wrap gap-2.5">
                {JOB_TYPES.map((jt) => (
                  <TouchableOpacity
                    key={jt.value}
                    onPress={() => setSelectedJobType(jt.value)}
                    className={[
                      'px-3.5 py-2 rounded-lg border text-center',
                      selectedJobType === jt.value
                        ? 'border-lime-500 bg-lime-500/20'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800',
                    ].filter(Boolean).join(' ')}
                  >
                    <Text
                      className={[
                        'text-sm font-semibold',
                        selectedJobType === jt.value ? 'text-slate-900' : 'text-slate-500 dark:text-slate-400',
                      ].filter(Boolean).join(' ')}
                    >
                      {jt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View className="mb-2">
              <Text className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Kategori
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity key={cat} onPress={() => {}} className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <Text className="text-sm text-slate-500 dark:text-slate-400">{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <Input
              label="Deskripsi Pekerjaan"
              placeholder="Jelaskan tanggung jawab pekerjaan..."
              value=""
              onChangeText={() => {}}
            />
            <Input
              label="Syarat (pisahkan koma)"
              placeholder="React Native, TypeScript, Expo"
              value=""
              onChangeText={() => {}}
            />
            <Input
              label="Tanggal Deadline"
              placeholder="2026-12-31"
              value=""
              onChangeText={() => {}}
            />
          </View>

          <Button title="Posting Lowongan" onPress={() => {}} className="w-full mt-2 bg-lime-500" />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

