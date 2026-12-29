import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { RatingModal } from '@/components/ui/RatingModal';
import { ratingKey } from '@/utils/localRatings';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';
import { salaryInput } from '@/utils/jobPreferences';
import { offerError, stageOf, type Submission } from '@/utils/recruitment';

export function OfferPanel({ item, employer }: { item: Submission; employer: boolean }) {
  const change = useAppStore(s => s.changeSubmission);
  const addRating = useAppStore(s => s.addRating);
  const targetKey = ratingKey('submission', item.id);
  const saved = useAppStore(s => s.ratings.find(r => r.targetKind === 'employer' && r.targetKey === targetKey));
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(false);
  const [salary, setSalary] = useState('');
  const [startDate, setStartDate] = useState('');
  const [terms, setTerms] = useState('');
  const stage = stageOf(item);
  const offer = item.offer;

  function submit() {
    const draft = { salary: Number(salary.replace(/\./g, '')), startDate: startDate.trim(), terms };
    const error = offerError(draft, Date.now());
    if (error) return Alert.alert('Periksa penawaran', error);
    Alert.alert('Kirim penawaran?', item.name + ' · ' + formatRupiah(draft.salary) + '/bulan · ' + draft.startDate, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Kirim', onPress: async () => {
        if (!await change(item.id, { type: 'offered', offer: draft })) Alert.alert('Penawaran belum terkirim. Periksa status lamaran.');
      } },
    ]);
  }

  function respond(type: 'hired' | 'refused') {
    const accept = type === 'hired';
    Alert.alert(accept ? 'Terima penawaran?' : 'Tolak penawaran?', item.title + ' · ' + item.company + '\nKeputusan ini akan mengakhiri proses seleksi.', [
      { text: 'Batal', style: 'cancel' },
      { text: accept ? 'Terima' : 'Tolak', style: accept ? 'default' : 'destructive', onPress: async () => {
        if (!await change(item.id, { type })) Alert.alert('Status lamaran sudah berubah.');
      } },
    ]);
  }

  if (!offer) {
    if (!employer || (stage !== 'viewed' && stage !== 'confirmed')) return null;
    return (
      <View className="gap-3">
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: editing }}
          className="min-h-[44px] justify-center" onPress={() => setEditing(!editing)}>
          <Text className="font-bold text-lime-800 dark:text-primary">{editing ? 'Batalkan draf' : 'Buat penawaran kerja'}</Text>
        </Pressable>
        {editing && <>
          <Input label="Gaji per bulan (Rp)" keyboardType="number-pad" value={salary} onChangeText={t => setSalary(salaryInput(t))} />
          <Input label="Mulai bekerja (DD/MM/YYYY)" value={startDate} onChangeText={setStartDate} />
          <Input label="Ketentuan dan fasilitas (opsional)" multiline numberOfLines={3} value={terms} onChangeText={setTerms} />
          <Button title="Kirim penawaran" onPress={submit} />
        </>}
      </View>
    );
  }
  return (
    <View className="gap-2 rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
      <Text className="font-bold text-slate-900 dark:text-white">Penawaran kerja</Text>
      <Text className="text-lg font-black text-lime-800 dark:text-primary">{formatRupiah(offer.salary)} / bulan</Text>
      <Text className="text-sm text-slate-700 dark:text-slate-200">Mulai bekerja · {offer.startDate}</Text>
      {!!offer.terms && <Text className="text-sm leading-5 text-slate-700 dark:text-slate-200">{offer.terms}</Text>}
      {stage === 'offered' && (employer
        ? <Text className="text-sm text-slate-600 dark:text-slate-300">Menunggu keputusan pelamar.</Text>
        : <View className="mt-2 flex-row gap-2">
            <Button title="Tolak" variant="outline" className="flex-1" onPress={() => respond('refused')} />
            <Button title="Terima" className="flex-1" onPress={() => respond('hired')} />
          </View>)}
      {stage === 'hired' && !employer && <>
        {saved ? <Text className="font-semibold text-slate-700 dark:text-slate-200">Penilaian lokal Anda · {saved.stars}/5</Text> :
          <Button title="Nilai perusahaan" variant="outline" onPress={() => setRating(true)} />}
        <RatingModal visible={rating} title="Ulas perusahaan" subtitle={item.company} onClose={() => setRating(false)}
          onSubmit={(stars, comment) => addRating({ targetKind: 'employer', targetKey, stars, comment })} />
      </>}
    </View>
  );
}
