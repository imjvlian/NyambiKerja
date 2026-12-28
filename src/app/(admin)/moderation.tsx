import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { moderate, refreshModeration, useAppStore } from '@/store/useAppStore';

export default function ModerationQueue() {
  const [tab, setTab] = useState(0);
  const dashboard = useAppStore(s => s.dashboard);
  const failed = useAppStore(s => s.moderationFailed);
  const reports = useAppStore(s => s.reports);
  const pending = reports.filter(item => item.status === 'pending');
  const items = dashboard?.items.filter(item => item.blocked === (tab === 2)) ?? [];
  function confirm(kind: string, id: string, block: boolean, report?: string) {
    const label = block ? 'Blokir konten' : report ? 'Abaikan laporan' : 'Buka blokir';
    Alert.alert(label + '?', block ? 'Konten akan disembunyikan. Pemilik tidak dapat mengaktifkannya selama diblokir.' :
      report ? 'Laporan akan ditutup.' : 'Pemilik dapat mengaktifkan kembali konten secara manual.', [
      { text: 'Batal' }, { text: label, onPress: async () => {
        if (!await moderate(kind,id,block,report)) Alert.alert('Keputusan belum tersimpan', 'Periksa akses dan status terbaru.');
      } },
    ]);
  }
  const body = 'text-sm leading-5 text-slate-600 dark:text-slate-300';
  const heading = 'text-base font-bold text-slate-900 dark:text-white';
  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-3 px-5 pb-10 pt-6">
      <View className="flex-row items-center justify-between">
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Moderasi</Text>
        <Pressable accessibilityRole="button" className="min-h-11 justify-center" onPress={() => void refreshModeration()}>
          <Text className="font-bold text-lime-800 dark:text-primary">Muat ulang</Text>
        </Pressable>
      </View>
      <View className="flex-row gap-1 rounded-2xl bg-slate-200 p-1 dark:bg-slate-900">
        {['Laporan (' + pending.length + ')', 'Konten', 'Diblokir'].map((label,i) =>
          <Pressable key={label} accessibilityRole="tab" accessibilityState={{ selected: tab === i }} onPress={() => setTab(i)}
            className={'min-h-11 flex-1 items-center justify-center rounded-xl ' + (tab === i ? 'bg-primary' : '')}>
            <Text className={'text-sm font-bold ' + (tab === i ? 'text-slate-950' : 'text-slate-700 dark:text-slate-300')}>{label}</Text>
          </Pressable>)}
      </View>
      {failed ? <Text className={body}>Data belum diperbarui. Periksa koneksi dan akses admin.</Text> :
        !dashboard ? <Text className={body}>Memuat data…</Text> :
        !(tab ? items : pending).length && <Text className={body}>Tidak ada item dalam daftar ini.</Text>}
      {tab === 0 ? pending.map(item => <Card key={item.id} className="gap-2">
        <Text className={heading}>{item.targetTitle}</Text>
        <Text className={body}>{item.date} · {item.reason}</Text>
        {!!item.description && <Text className={body}>{item.description}</Text>}
        <View className="flex-row gap-2">
          <Button title="Blokir" className="flex-1" variant="danger" onPress={() => confirm(item.targetKind,item.targetId,true,item.id)} />
          <Button title="Abaikan" className="flex-1" variant="outline" onPress={() => confirm(item.targetKind,item.targetId,false,item.id)} />
        </View>
      </Card>) : items.map(item => <Card key={item.id} className="gap-2">
        <Text className={heading}>{item.title}</Text>
        <Text className={body}>{item.kind === 'job' ? 'Lowongan' : 'Tugas'} · {item.company} · {item.active ? 'Aktif' : 'Nonaktif'}</Text>
        <Button title={item.blocked ? 'Buka blokir' : 'Blokir'} variant="outline" onPress={() => confirm(item.kind,item.id,!item.blocked)} />
      </Card>)}
    </ScrollView>
  );
}
