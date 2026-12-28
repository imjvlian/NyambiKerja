import { useProfileSave } from '@/hooks/useProfileSave';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FilterChoices } from '@/components/FilterChoices';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { JOBS, JOB_TYPE_LABELS } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { WORK_MODES, type JobType } from '@/types';
import { emptyPreferences, parsePreferences, salaryInput } from '@/utils/jobPreferences';

const categories = [...new Set(JOBS.map(job => job.category))];

export default function JobPreferencesScreen() {
  const router = useRouter();
  const saved = useAppStore(s => s.user?.jobPreferences) ?? emptyPreferences;
  const { commit, saving } = useProfileSave();
  const [fields, setFields] = useState(saved.categories);
  const [types, setTypes] = useState(saved.types);
  const [modes, setModes] = useState(saved.modes);
  const [min, setMin] = useState(() => salaryInput(String(saved.minMonthly ?? '')));
  const [max, setMax] = useState(() => salaryInput(String(saved.maxMonthly ?? '')));
  const { value, error } = parsePreferences({ categories: fields, types, modes }, min, max);

  function reset() {
    setFields([]);
    setTypes([]);
    setModes([]);
    setMin('');
    setMax('');
  }

  async function save() {
    if (error) return;
    if (await commit({ jobPreferences: value })) router.back();
  }

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="px-5 pb-16 pt-6">
        <ScreenHeading title="Preferensi pekerjaan" />
        <Text className="mb-2 mt-1 text-sm leading-5 text-slate-600 dark:text-slate-300">
          Pilih satu atau beberapa opsi untuk mengurutkan rekomendasi di Beranda. Kosongkan jika fleksibel.
        </Text>
        <FilterChoices title="Bidang pekerjaan" options={categories} value={fields} onChange={setFields} />
        <FilterChoices<JobType> title="Jenis pekerjaan" labels={JOB_TYPE_LABELS}
          options={['full_time', 'part_time', 'freelance', 'contract']} value={types} onChange={setTypes} />
        <FilterChoices title="Sistem kerja" options={WORK_MODES} value={modes} onChange={setModes} />
        <Card className="mt-4 gap-3">
          <Text className="text-base font-bold text-slate-900 dark:text-white">Ekspektasi gaji per bulan (Rp)</Text>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Input label="Minimum" value={min} onChangeText={t => setMin(salaryInput(t))}
                keyboardType="number-pad" placeholder="4.000.000" />
            </View>
            <View className="flex-1">
              <Input label="Maksimum" value={max} onChangeText={t => setMax(salaryInput(t))}
                keyboardType="number-pad" placeholder="7.000.000" />
            </View>
          </View>
          {error ? <Text accessibilityRole="alert" className="text-sm text-red-700 dark:text-red-400">{error}</Text>
            : <Text className="text-xs text-slate-600 dark:text-slate-300">Boleh isi satu batas saja.</Text>}
        </Card>
        <Button className="mt-5" title="Simpan preferensi" disabled={saving || !!error} onPress={save} />
        <Pressable accessibilityRole="button" onPress={reset} className="mt-1 min-h-[44px] items-center justify-center">
          <Text className="font-semibold text-slate-600 dark:text-slate-300">Kosongkan semua</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
