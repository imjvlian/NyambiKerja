import { openURL } from 'expo-linking';
import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { deliveryError, submitDelivery, validDeliveryUrl } from '@/utils/deliveries';
import { progressPercent } from '@/utils/milestones';
import type { PanelProps as Props } from './ProjectPanel';

function DeliveryForm({ project, side, onChange }: Props) {
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [attempted, setAttempted] = useState(false);
  const error = deliveryError(project, side, url, note);

  return (
    <View className="gap-3">
      <View className="gap-1.5">
        <Text className="text-sm font-semibold text-slate-600 dark:text-slate-300">Tautan hasil</Text>
        <TextInput value={url} onChangeText={setUrl} accessibilityLabel="Tautan hasil"
          autoCapitalize="none" autoCorrect={false} keyboardType="url"
          placeholder="https://…" placeholderTextColor="#94a3b8"
          className="min-h-12 rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900 dark:border-slate-700 dark:text-slate-100" />
        <Text className="text-xs text-slate-600 dark:text-slate-400">Pastikan pemberi kerja dapat membuka tautan ini.</Text>
      </View>
      <Input label="Catatan penyerahan" value={note} onChangeText={setNote}
        multiline numberOfLines={3} placeholder="Jelaskan hasil atau perubahan yang dikirim" />
      {attempted && error && (
        <Text selectable accessibilityRole="alert" className="text-red-700 dark:text-red-300">{error}</Text>
      )}
      <Button title={project.status === 'revision' ? 'Kirim hasil revisi' : 'Serahkan hasil'} onPress={() => {
        setAttempted(true);
        if (!error) onChange(submitDelivery(project, side, url, note));
      }} />
    </View>
  );
}

export function Deliveries(props: Props) {
  const { project, side } = props;
  const entries = project.deliveries ?? [];
  const editable = side === 'worker' && (project.status === 'active' || project.status === 'revision');
  if (!editable && !entries.length) return null;

  return (
    <View className="gap-3 border-t border-slate-200 pt-3 dark:border-slate-800">
      <Text className="font-bold text-slate-900 dark:text-white">Hasil pekerjaan</Text>
      {entries.slice().reverse().map((entry, index) => (
        <View key={entries.length - index} className="gap-1 rounded-xl bg-slate-100 px-3 py-2 dark:bg-slate-800">
          <Text className="text-xs font-bold text-slate-600 dark:text-slate-300">
            Versi {entries.length - index} · {new Date(entry.submittedAt).toLocaleString('id-ID')}
          </Text>
          <Text selectable className="leading-5 text-slate-900 dark:text-white">{entry.note}</Text>
          <Pressable accessibilityRole="link" className="min-h-11 justify-center"
            onPress={() => {
              if (!validDeliveryUrl(entry.url)) return Alert.alert('Tautan tidak valid');
              openURL(entry.url).catch(() => Alert.alert('Tautan tidak dapat dibuka', 'Periksa kembali alamat hasil.'));
            }}>
            <Text className="font-semibold text-lime-800 underline dark:text-primary">{entry.url}</Text>
          </Pressable>
          {entry.revisionReason && (
            <View className="gap-1 border-t border-slate-200 py-2 dark:border-slate-700">
              <Text className="font-bold text-amber-800 dark:text-amber-300">Permintaan revisi</Text>
              <Text selectable className="text-slate-800 dark:text-slate-100">{entry.revisionReason}</Text>
            </View>
          )}
        </View>
      ))}
      {editable && (project.status === 'active' && progressPercent(project) < 100
        ? <Text className="text-slate-600 dark:text-slate-300">Selesaikan semua tahapan untuk menyerahkan hasil.</Text>
        : <DeliveryForm key={project.id} {...props} />)}
    </View>
  );
}
