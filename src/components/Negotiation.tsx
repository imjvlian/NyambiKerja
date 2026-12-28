import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { bidHistory, parsePrice, respond } from '@/utils/projects';
import { formatRupiah } from '@/utils/format';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import type { PanelProps } from './ProjectPanel';

export function Negotiation({ project, side, onChange }: PanelProps) {
  const [price, setPrice] = useState('');
  const [confirm, setConfirm] = useState(false);
  const bids = bidHistory(project);
  if (project.status !== 'pending' && bids.length === 1) return null;

  return (
    <Card className="gap-3">
      <Text className="text-base font-black text-slate-900 dark:text-white">Riwayat harga</Text>
      {bids.map((bid, i) => (
        <View key={i} className="flex-row flex-wrap justify-between gap-1">
          <Text className="text-slate-600 dark:text-slate-300">{i + 1}. {project[bid.by]}</Text>
          <Text className="font-bold text-slate-900 dark:text-white">{formatRupiah(bid.price)}</Text>
        </View>
      ))}
      {project.status === 'pending' && (bids.at(-1)?.by === side ? (
        <Text className="text-slate-600 dark:text-slate-300">Menunggu tanggapan pihak lain.</Text>
      ) : confirm ? (
        <>
          <Text className="text-slate-900 dark:text-white">Tutup negosiasi dan tolak penawaran ini?</Text>
          <Button title="Ya, tolak" variant="danger" onPress={() => onChange(respond(project, side, 'decline'))} />
          <Button title="Batal" variant="outline" onPress={() => setConfirm(false)} />
        </>
      ) : (
        <>
          <Button title={'Setujui ' + formatRupiah(project.price)} onPress={() => onChange(respond(project, side, 'agree'))} />
          <TextInput accessibilityLabel="Harga baru" placeholder="Harga baru (Rp)" keyboardType="number-pad"
            value={price} onChangeText={setPrice} placeholderTextColor="#8491a5"
            className="min-h-12 rounded-xl border border-slate-300 px-4 text-slate-900 dark:border-slate-700 dark:text-white" />
          <Button title={parsePrice(price) ? 'Tawar ' + formatRupiah(parsePrice(price)) : 'Tawarkan harga lain'}
            variant="outline" disabled={!parsePrice(price) || parsePrice(price) === project.price}
            onPress={() => onChange(respond(project, side, 'counter', price))} />
          <Button title="Tolak" variant="danger" onPress={() => setConfirm(true)} />
        </>
      ))}
    </Card>
  );
}
