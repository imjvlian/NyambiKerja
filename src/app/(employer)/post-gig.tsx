import { TaskSync } from '@/components/TaskSync';
import { useCallback, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { SwitchToggle } from '@/components/ui/SwitchToggle';
import { useEmployer } from '@/hooks/useEmployer';
import { useAppStore } from '@/store/useAppStore';
import type { GigPlatform } from '@/types';
import { formatRupiah } from '@/utils/format';
import { emptyGigDraft, gigBudget, gigError, gigFromDraft, platforms, type GigDraft } from '@/utils/gigEditor';

const heading = 'text-base font-black text-slate-900 dark:text-white';
const detail = 'text-sm leading-5 text-slate-600 dark:text-slate-300';

function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}
      className={`min-h-11 justify-center rounded-full px-3.5 ${selected ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}>
      <Text className={`text-sm font-bold ${selected ? 'text-slate-950' : 'text-slate-600 dark:text-slate-200'}`}>{label}</Text>
    </Pressable>
  );
}

export default function PostGigScreen() {
  const { gigs, companyName, publishGig, toggleGig } = useEmployer();
  const balance = useAppStore(s => s.balance);
  const [mode, setMode] = useState<'edit' | 'preview' | 'list'>('edit');
  const { view } = useLocalSearchParams<{ view?: string }>();
  useFocusEffect(useCallback(() => {
    if (view === 'list' || view === 'edit') setMode(view);
  }, [view]));
  const [draft, setDraft] = useState(emptyGigDraft);
  const [checked, setChecked] = useState(false);
  const published = useRef(false);
  const gig = gigFromDraft(draft, companyName);
  const budget = gigBudget(gig.reward, gig.quota);
  const error = gigError(gig, balance);
  const update = (patch: Partial<GigDraft>) => setDraft(previous => ({ ...previous, ...patch }));

  async function submit() {
    setChecked(true);
    if (error) return;
    if (mode === 'edit') {
      published.current = false;
      setMode('preview');
      return;
    }
    if (published.current) return;
    published.current = true;
    if (!await publishGig(gig)) {
      published.current = false;
      Alert.alert('Tugas belum terbit', 'Periksa saldo dan data perusahaan, lalu coba lagi.');
      return;
    }
    setDraft(emptyGigDraft);
    setChecked(false);
    setMode('list');
  }

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView key={mode} keyboardShouldPersistTaps="handled" contentContainerClassName="gap-4 px-5 pb-12 pt-6">
        <TaskSync />
        <ScreenHeading title={mode === 'preview' ? 'Pratinjau tugas' : 'Tugas sampingan'} />
        {mode !== 'preview' && (
          <View className="flex-row flex-wrap gap-2">
            <Choice label="Buat tugas" selected={mode === 'edit'} onPress={() => setMode('edit')} />
            <Choice label={`Tugas saya (${gigs.length})`} selected={mode === 'list'} onPress={() => setMode('list')} />
          </View>
        )}
        {mode === 'list' && (
          <>
            <Button title="Periksa bukti pekerja" onPress={() => router.push('/(employer)/proofs')} />
            {!gigs.length && (
              <Card className="gap-2">
                <Text className={heading}>Belum ada tugas</Text>
                <Text className={detail}>Pilih Buat tugas untuk menerbitkan tugas pertama Anda.</Text>
              </Card>
            )}
            {gigs.map(item => (
              <Card key={item.id} className="gap-2">
                <View className="min-h-11 flex-row items-center justify-between gap-3">
                  <Text className={detail}>{platforms[item.platform]} · {item.active ? 'Aktif' : 'Nonaktif'}</Text>
                  <SwitchToggle value={item.active} accessibilityLabel={`Aktifkan tugas ${item.title}`}
                    onValueChange={async active => {
                      if (!await toggleGig(item.id, active)) Alert.alert('Status tugas tidak dapat diubah', 'Periksa kuota dan saldo.');
                    }} />
                </View>
                <Text className={heading}>{item.title}</Text>
                <Text className={detail}>{formatRupiah(item.reward)} per pekerja · {item.timeLimitMinutes} menit</Text>
                <Text className={detail}>Sisa kuota {item.remainingQuota} dari {item.quota}</Text>
              </Card>
            ))}
          </>
        )}
        {mode === 'edit' && (
          <>
            <Card className="gap-4">
              <Text className={heading}>Detail tugas</Text>
              <Input label="Judul tugas" value={draft.title} onChangeText={title => update({ title })} placeholder="Uji formulir pendaftaran" />
              <Input label="Deskripsi" value={draft.description} onChangeText={description => update({ description })}
                multiline numberOfLines={3} placeholder="Jelaskan tujuan dan hasil yang diharapkan" />
              <View className="gap-2">
                <Text className={detail}>Platform</Text>
                <View className="flex-row flex-wrap gap-2">
                  {(Object.keys(platforms) as GigPlatform[]).map(platform => (
                    <Choice key={platform} selected={draft.platform === platform} label={platforms[platform]}
                      onPress={() => update({ platform })} />
                  ))}
                </View>
              </View>
            </Card>
            <Card className="gap-4">
              <Text className={heading}>Panduan pekerja</Text>
              <Input label="Langkah pengerjaan, satu per baris" value={draft.steps} onChangeText={steps => update({ steps })}
                placeholder={'Buka tautan survei\nIsi dan kirim formulir'} multiline numberOfLines={4} />
              <Input label="Bukti gambar" value={draft.proofRequired} onChangeText={proofRequired => update({ proofRequired })}
                placeholder="Tangkapan layar konfirmasi" />
              <Input label="Batas waktu (menit)" value={draft.timeLimitMinutes} keyboardType="number-pad"
                onChangeText={timeLimitMinutes => update({ timeLimitMinutes })} />
            </Card>
            <Card className="gap-4">
              <Text className={heading}>Anggaran</Text>
              <Input label="Imbalan per pekerja (Rp)" value={draft.reward} keyboardType="number-pad"
                onChangeText={reward => update({ reward })} placeholder="2500" />
              <Input label="Kuota pekerja" value={draft.quota} keyboardType="number-pad"
                onChangeText={quota => update({ quota })} placeholder="10" />
            </Card>
          </>
        )}
        {mode === 'preview' && (
          <Card className="gap-3">
            <Text className={detail}>{gig.employerName} · {platforms[gig.platform]} · {gig.timeLimitMinutes} menit</Text>
            <Text className="text-xl font-black text-slate-900 dark:text-white">{gig.title}</Text>
            <Text className={detail}>{gig.description}</Text>
            <Text className={heading}>Langkah pengerjaan</Text>
            {gig.steps.map((step, index) => <Text key={step} className={detail}>{index + 1}. {step}</Text>)}
            <Text className={heading}>Bukti gambar</Text>
            <Text className={detail}>{gig.proofRequired}</Text>
          </Card>
        )}
        {mode !== 'list' && (
          <>
            <View className="gap-2 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-5">
              <Text className="font-bold text-slate-900 dark:text-white">Anggaran maksimum</Text>
              <Text className="text-2xl font-black text-lime-800 dark:text-primary">{budget ? formatRupiah(budget) : '—'}</Text>
              {!!budget && <Text className="text-slate-900 dark:text-white">{formatRupiah(gig.reward)} × {gig.quota} pekerja</Text>}
              <Text className="text-slate-900 dark:text-white">Saldo saat ini {formatRupiah(balance)}</Text>
              <Text className="text-sm leading-5 text-slate-600 dark:text-slate-300">Saldo tidak ditahan saat tugas terbit. Saldo dipotong per pekerja saat Anda menyetujui bukti.</Text>
            </View>
            {budget > balance && <Button title="Isi saldo" variant="outline" onPress={() => router.push('/(employer)/topup')} />}
            {checked && !!error && <Text accessibilityLiveRegion="polite" className="font-semibold text-red-700 dark:text-red-300">{error}</Text>}
            {mode === 'preview' && (
              <>
                <Text className={detail}>Tugas aktif dapat diambil selama kuota tersedia.</Text>
                <Button title="Ubah rincian" variant="outline" onPress={() => setMode('edit')} />
              </>
            )}
            <Button title={mode === 'preview' ? 'Terbitkan tugas' : 'Pratinjau tugas'} onPress={submit} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
