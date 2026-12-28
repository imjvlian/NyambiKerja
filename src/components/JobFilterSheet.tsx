import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { FilterChoices } from '@/components/FilterChoices';
import { EDUCATION_LEVELS, EXPERIENCE_LEVELS, WORK_MODES, type JobType } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { hasCityCoordinates } from '@/utils/location';
import { JOBS, JOB_TYPE_LABELS } from '@/data/mock';
import { salaryUnits, type JobFilters } from '@/utils/searchJobs';

const units = [...new Set(JOBS.map((job) => job.salaryType))];

interface Props {
  filters: JobFilters;
  onApply: (next: JobFilters) => void;
  onClose: () => void;
}

function digits(text: string) {
  return text.replace(/\D/g, '').slice(0, 12);
}

export function JobFilterSheet({ filters, onApply, onClose }: Props) {
  const city = useAppStore((s) => s.location);
  const known = hasCityCoordinates(city);
  const [modes, setModes] = useState(filters.modes);
  const [radiusKm, setRadius] = useState(filters.radiusKm);
  const [postedDays, setDays] = useState(filters.postedDays);
  const [types, setTypes] = useState(filters.types);
  const [education, setEducation] = useState(filters.education);
  const [experience, setExperience] = useState(filters.experience);
  const value = filters.salary;
  const [unit, setUnit] = useState(value?.unit ?? units[0] ?? 'bulan');
  const [min, setMin] = useState(String(value?.min ?? ''));
  const [max, setMax] = useState(String(value?.max ?? ''));
  const invalid = !!min && !!max && Number(min) > Number(max);

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end bg-black/60">
        <Pressable accessibilityLabel="Batal" onPress={onClose} className="absolute inset-0" />
        <View className="max-h-[95%] rounded-t-3xl bg-white dark:bg-slate-900">
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="px-5 pb-2 pt-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-xl font-black text-slate-900 dark:text-white">Filter lowongan</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Tutup" onPress={onClose}
                className="h-11 w-11 items-center justify-center">
                <Ionicons name="close" size={24} color="#94A3B8" />
              </Pressable>
            </View>
            <FilterChoices title="Sistem kerja" options={WORK_MODES} value={modes} onChange={setModes} />
            <FilterChoices<number> single title="Waktu terbit" options={[1, 3, 7, 30]}
              labels={{ 1: '24 jam', 3: '3 hari', 7: '7 hari', 30: '30 hari' }}
              value={postedDays ? [postedDays] : []} onChange={([days]) => setDays(days)} />
            <FilterChoices<number> single title={`Radius dari ${city}`} options={[5, 10, 25, 50, 100]}
              labels={{ 5: '5 km', 10: '10 km', 25: '25 km', 50: '50 km', 100: '100 km' }}
              value={radiusKm ? [radiusKm] : []} onChange={([km]) => setRadius(km)} />
            <Text className="text-xs text-slate-600 dark:text-slate-400">
              {known ? 'Perkiraan antarpusat kota. Radius mengecualikan pekerjaan remote.' : 'Lokasi belum dikenali. Pilih kota lain untuk memakai radius.'}
            </Text>
            <FilterChoices title="Pengalaman kerja" options={EXPERIENCE_LEVELS}
              value={experience} onChange={setExperience} />
            <FilterChoices<JobType> title="Jenis pekerjaan" labels={JOB_TYPE_LABELS}
              options={['full_time', 'part_time', 'freelance', 'contract']} value={types} onChange={setTypes} />
            <FilterChoices title="Pendidikan minimum" options={EDUCATION_LEVELS}
              value={education} onChange={setEducation} />
            <Text className="mb-2 mt-4 text-base font-bold text-slate-900 dark:text-white">
              Gaji per {salaryUnits[unit]} (Rp)
            </Text>
            {units.length > 1 && (
              <View className="mb-4 flex-row flex-wrap gap-2">
                {units.map((item) => (
                  <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: item === unit }}
                    onPress={() => { if (unit !== item) { setUnit(item); setMin(''); setMax(''); } }}
                    className={`rounded-full px-4 py-3 ${item === unit ? 'bg-primary' : 'bg-slate-200'}`}>
                    <Text className="font-bold text-slate-950">Per {salaryUnits[item]}</Text>
                  </Pressable>
                ))}
              </View>
            )}
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Input label="Minimum" keyboardType="number-pad" placeholder="0"
                  value={min ? Number(min).toLocaleString('id-ID') : ''} onChangeText={(text) => setMin(digits(text))} />
              </View>
              <View className="flex-1">
                <Input label="Maksimum" keyboardType="number-pad" placeholder="Tanpa batas"
                  value={max ? Number(max).toLocaleString('id-ID') : ''} onChangeText={(text) => setMax(digits(text))} />
              </View>
            </View>
            {invalid && <Text accessibilityRole="alert" className="mt-3 text-red-600 dark:text-red-400">
              Gaji minimum melebihi maksimum.
            </Text>}
          </ScrollView>
          <View className="flex-row items-center gap-4 px-5 pb-6 pt-2">
            <Pressable onPress={() => {
              setMin(''); setMax(''); setExperience([]); setTypes([]); setEducation([]);
              setModes([]); setRadius(undefined); setDays(undefined);
            }} accessibilityRole="button" className="px-2 py-4">
              <Text className="font-bold text-slate-700 dark:text-slate-200">Atur ulang</Text>
            </Pressable>
            <Button title="Terapkan" className="flex-1" disabled={invalid || (!!radiusKm && !known)}
              onPress={() => onApply({
                types, education, experience, modes, radiusKm, postedDays,
                salary: min || max ? {
                  unit, min: min ? Number(min) : undefined, max: max ? Number(max) : undefined,
                } : undefined,
              })} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
