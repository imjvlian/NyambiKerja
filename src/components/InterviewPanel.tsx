import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAppStore } from '@/store/useAppStore';
import { parseSchedule, reminderTime, stageOf, type RecruitmentAction, type Submission } from '@/utils/recruitment';

export function InterviewPanel({ item, employer }: { item: Submission; employer: boolean }) {
  const change = useAppStore(s => s.changeSubmission);
  const toggleReminder = useAppStore(s => s.toggleReminder);
  const [busy, setBusy] = useState(false);
  const [now] = useState(() => Date.now());
  const [editing, setEditing] = useState(false);
  const [day, setDay] = useState('');
  const [time, setTime] = useState('');
  const [venue, setVenue] = useState(item.interview?.venue ?? '');
  const stage = stageOf(item);
  const meeting = item.interview;
  if (stage === 'submitted' || (!employer && !meeting)) return null;

  async function send(action: RecruitmentAction) {
    if (!await change(item.id, action)) return Alert.alert('Periksa kembali status dan jadwal wawancara.');
    setEditing(false);
  }
  function invite() {
    const at = parseSchedule(day, time);
    if (!(at > Date.now()) || !venue.trim()) return Alert.alert('Isi tanggal dan jam mendatang serta lokasi atau tautan.');
    send({ type: 'invited', interview: { at, venue } });
  }
  return (
    <View className="gap-2 rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
      <Text className="font-bold text-slate-900 dark:text-white">Wawancara</Text>
      {meeting && stage !== 'reschedule' && <>
        <Text className="font-semibold text-slate-800 dark:text-slate-100">
          {new Date(meeting.at).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })} · waktu lokal
        </Text>
        <Text selectable className="text-slate-700 dark:text-slate-200">{meeting.venue}</Text>
      </>}
      {stage === 'reschedule' && <Text className="text-slate-700 dark:text-slate-200">Menunggu jadwal baru dari perekrut.</Text>}
      {employer ? (
        <>
          <Pressable accessibilityRole="button" className="min-h-[44px] justify-center" onPress={() => setEditing(!editing)}>
            <Text className="font-bold text-lime-800 dark:text-primary">{editing ? 'Batal' : meeting ? 'Atur jadwal baru' : 'Undang wawancara'}</Text>
          </Pressable>
          {editing && <>
            <Input label="Tanggal (DD/MM/YYYY)" placeholder="31/12/2026" value={day} onChangeText={setDay} />
            <Input label="Jam lokal (HH:MM)" placeholder="14:30" value={time} onChangeText={setTime} />
            <Input label="Lokasi atau tautan rapat" value={venue} onChangeText={setVenue} />
            <Button title="Kirim undangan" onPress={invite} />
          </>}
        </>
      ) : (stage === 'invited' || stage === 'confirmed') && <>
        {stage === 'invited' && <Button title="Konfirmasi hadir" onPress={() => send({ type: 'confirmed' })} />}
        {stage === 'confirmed' && (reminderTime(item, now) ? (
          <Button disabled={busy} title={item.reminderId ? 'Batalkan pengingat' : 'Ingatkan 30 menit sebelumnya'}
            onPress={async () => {
              setBusy(true);
              try {
                if (!await toggleReminder(item.id)) Alert.alert('Periksa jadwal dan izin notifikasi.');
              } catch {
                Alert.alert('Pengingat tidak dapat diubah.');
              } finally { setBusy(false); }
            }} />
        ) : <Text className="text-sm text-slate-600 dark:text-slate-300">Waktu pengingat telah lewat.</Text>)}
        <Pressable accessibilityRole="button" className="min-h-[44px] justify-center" onPress={() => send({ type: 'reschedule' })}>
          <Text className="font-semibold text-lime-800 dark:text-primary">Minta jadwal baru</Text>
        </Pressable>
        {stage === 'invited' && <Pressable accessibilityRole="button" className="min-h-[44px] justify-center"
          onPress={() => Alert.alert('Tolak undangan?', 'Proses seleksi akan berakhir.', [
            { text: 'Batal' }, { text: 'Tolak', style: 'destructive', onPress: () => send({ type: 'declined' }) },
          ])}>
          <Text className="font-semibold text-red-600 dark:text-red-400">Tolak undangan</Text>
        </Pressable>}
      </>}
    </View>
  );
}
