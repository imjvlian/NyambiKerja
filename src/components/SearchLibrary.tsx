import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SwitchToggle } from '@/components/ui/SwitchToggle';
import { searchKey, searchName, useUserSearches, type SearchInput } from '@/store/useSearchStore';
import { searchJobs, type JobSort } from '@/utils/searchJobs';
import { useJobs } from '@/hooks/useEmployer';
import { JOB_TYPE_LABELS } from '@/data/options';
import { formatRupiah } from '@/utils/format';

export const sortLabels: Record<JobSort, string> = {
  recommended: 'Rekomendasi', newest: 'Terbaru', nearest: 'Terdekat',
  salary: 'Gaji tertinggi', match: 'Kecocokan',
};

function describe(input: SearchInput) {
  const { modes, salary, types, education, experience, postedDays, radiusKm } = input.filters;
  return [
    input.query, input.category === 'Semua' ? '' : input.category, input.location,
    radiusKm && `${radiusKm} km`, postedDays && `${postedDays} hari terakhir`,
    ...modes, ...types.map((type) => JOB_TYPE_LABELS[type]), ...experience, ...education,
    salary && `${formatRupiah(salary.min ?? 0)} – ${salary.max == null ? '∞' : formatRupiah(salary.max)}/${salary.unit}`,
    sortLabels[input.sort],
  ].filter(Boolean).join(' · ');
}

function matchingIds(input: SearchInput, jobs: ReturnType<typeof useJobs>) {
  return searchJobs(jobs, input.query, input.category, input.filters, { location: input.location })
    .map((job) => job.id);
}

interface Props {
  current: SearchInput;
  onLoad: (input: SearchInput) => void;
  onClose: () => void;
}

export function SearchLibrary({ current, onLoad, onClose }: Props) {
  const store = useUserSearches();
  const jobs = useJobs();
  const existing = store.saved.find((entry) => searchKey(entry) === searchKey(current));
  const [name, setName] = useState(existing?.name ?? searchName(current));
  const [alerts, setAlerts] = useState(existing?.alerts ?? false);

  function save() {
    store.save(current, name.trim() || searchName(current), alerts, matchingIds(current, jobs));
    store.remember(current);
    onClose();
  }

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end bg-black/60">
        <Pressable onPress={onClose} accessibilityLabel="Tutup" className="absolute inset-0" />
        <View className="max-h-[90%] rounded-t-3xl bg-white dark:bg-slate-900">
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="px-5 pb-8 pt-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-xl font-black text-slate-900 dark:text-white">Pencarian saya</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Tutup" onPress={onClose}
                className="h-11 w-11 items-center justify-center">
                <Ionicons name="close" size={24} color="#94A3B8" />
              </Pressable>
            </View>
            <Text className="mb-3 text-sm text-slate-600 dark:text-slate-300">{describe(current)}</Text>
            <Input label="Nama pencarian" value={name} onChangeText={(text) => setName(text.slice(0, 64))} />
            <View className="my-3 flex-row items-center gap-3">
              <View className="flex-1">
                <Text className="font-bold text-slate-900 dark:text-white">Notifikasi lowongan baru</Text>
                <Text className="text-xs text-slate-500 dark:text-slate-300">Diperiksa saat aplikasi dibuka atau kembali aktif.</Text>
              </View>
              <SwitchToggle accessibilityLabel="Notifikasi lowongan baru" value={alerts} onValueChange={setAlerts} />
            </View>
            <Button disabled={!store.ready} title={existing ? 'Perbarui pencarian' : 'Simpan pencarian'} onPress={save} />
            <Text className="mt-5 text-base font-bold text-slate-900 dark:text-white">Tersimpan</Text>
            {!store.saved.length && <Text className="mt-2 text-slate-500 dark:text-slate-300">Belum ada pencarian tersimpan.</Text>}
            {store.saved.map((entry) => (
              <View key={entry.id} className="flex-row items-center gap-2 border-b border-slate-200 py-2 dark:border-slate-700">
                <Pressable accessibilityRole="button" onPress={() => onLoad(entry)} className="flex-1 py-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{entry.name}</Text>
                  <Text className="mt-1 text-xs text-slate-500 dark:text-slate-300">{describe(entry)}</Text>
                </Pressable>
                <SwitchToggle accessibilityLabel={`Notifikasi ${entry.name}`} value={entry.alerts}
                  onValueChange={(enabled) => {
                    store.setAlerts(entry.id, enabled, matchingIds(entry, jobs));
                    if (entry.id === existing?.id) setAlerts(enabled);
                  }} />
                <Pressable accessibilityRole="button" accessibilityLabel={`Hapus ${entry.name}`}
                  className="h-11 w-11 items-center justify-center"
                  onPress={() => Alert.alert('Hapus pencarian?', entry.name, [
                    { text: 'Batal', style: 'cancel' },
                    { text: 'Hapus', style: 'destructive', onPress: () => store.remove(entry.id) },
                  ])}>
                  <Ionicons name="trash-outline" size={19} color="#94A3B8" />
                </Pressable>
              </View>
            ))}
            <View className="mt-3 flex-row items-center justify-between">
              <Text className="text-base font-bold text-slate-900 dark:text-white">Riwayat</Text>
              {!!store.history.length && (
                <Pressable accessibilityRole="button" onPress={() => Alert.alert('Bersihkan riwayat?', 'Pencarian tersimpan tetap tersedia.', [
                  { text: 'Batal', style: 'cancel' }, { text: 'Bersihkan', onPress: () => store.clearHistory() },
                ])} className="py-3">
                  <Text className="font-semibold text-slate-600 dark:text-slate-300">Bersihkan</Text>
                </Pressable>
              )}
            </View>
            {!store.history.length && <Text className="mt-2 text-slate-500 dark:text-slate-300">Riwayat muncul setelah Anda mencari.</Text>}
            {store.history.map((entry) => (
              <View key={entry.id} className="flex-row items-center gap-2">
                <Ionicons name="time-outline" size={18} color="#94A3B8" />
                <Pressable accessibilityRole="button" onPress={() => onLoad(entry)} className="flex-1 py-3">
                  <Text className="text-sm text-slate-700 dark:text-slate-200">{describe(entry)}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="Hapus dari riwayat"
                  className="h-11 w-11 items-center justify-center" onPress={() => store.removeHistory(entry.id)}>
                  <Ionicons name="close" size={19} color="#94A3B8" />
                </Pressable>
              </View>
            ))}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
