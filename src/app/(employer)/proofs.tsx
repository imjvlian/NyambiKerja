import { PrivateProof } from '@/components/PrivateProof';
import { TaskSync } from '@/components/TaskSync';
import { useEmployer } from '@/hooks/useEmployer';
import { Alert, Image, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import BackButton from '@/components/BackButton';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isImageUri(value: string | undefined): boolean {
  return !!value && /^(file|content|ph|https?):\/\//.test(value);
}

export default function EmployerProofsScreen() {
  const { proofs: submitted } = useEmployer();
  const completeGig = useAppStore(s => s.completeGig);

  function review(worker: string, id: string, approved: boolean, reward: number) {
    Alert.alert(approved ? 'Setujui dan bayar?' : 'Tolak bukti?',
      approved ? 'Saldo simulasi Anda akan berkurang ' + formatRupiah(reward) + ' dan masuk ke dompet pekerja.'
        : 'Pekerja tidak menerima imbalan untuk bukti ini.', [
        { text: 'Batal', style: 'cancel' },
        { text: approved ? 'Setujui' : 'Tolak', onPress: async () => {
          if (!await completeGig(worker, id, approved)) Alert.alert('Belum dapat diproses', 'Periksa saldo dan status bukti.');
        } },
      ]);
  }

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="px-5 pb-10 pt-6">
      <BackButton className="mb-2 self-start" />
      <Text className="mt-2 text-2xl font-black text-slate-900 dark:text-white">Verifikasi Bukti Tugas</Text>
      <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
        Periksa bukti pengerjaan. Jika disetujui, imbalan akan masuk ke saldo pekerja.
      </Text>

      <TaskSync />
      {submitted.length === 0 ? (
        <View className="mt-10 items-center gap-3 px-6">
          <Ionicons name="receipt-outline" size={48} color="#D4FF00" />
          <Text className="text-center text-base font-semibold text-slate-500 dark:text-slate-300">
            Tidak ada bukti yang menunggu verifikasi.
          </Text>
        </View>
      ) : (
        <View className="mt-5 gap-3">
          {submitted.map(({ worker, gigId, claim }) => (
            <Card key={worker + ':' + gigId}>
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{claim.title}</Text>
                  <Text className="mt-1 text-sm font-semibold text-slate-700 dark:text-primary">{formatRupiah(claim.reward)}</Text>
                </View>
                <Badge label="Menunggu" variant="warning" />
              </View>

              <View className="mt-3">
                {claim.proofId ? <PrivateProof key={claim.proofId} id={claim.proofId} /> : isImageUri(claim.proofUrl) ? (
                  <Image source={{ uri: claim.proofUrl }} className="h-48 w-full rounded-xl" resizeMode="cover" />
                ) : (
                  <View className="h-24 items-center justify-center rounded-xl bg-slate-100 px-4 dark:bg-slate-700">
                    <Text className="text-center text-xs font-semibold uppercase text-slate-400 dark:text-slate-300" numberOfLines={2}>
                      {claim.proofUrl ?? 'Bukti tidak tersedia'}
                    </Text>
                  </View>
                )}
              </View>

              <Text className="mt-3 text-xs text-slate-400">
                Dimulai: {formatDateTime(claim.startedAt)} · Batas waktu: {formatDateTime(claim.deadlineAt)}
              </Text>
              {claim.proofUrl && isImageUri(claim.proofUrl) ? (
                <Text className="mt-1 text-xs text-slate-400" numberOfLines={1}>
                  Bukti: {claim.proofUrl.split('/').pop() ?? claim.proofUrl}
                </Text>
              ) : null}

              <View className="mt-4 flex-row gap-3">
                <Button title="Setujui" className="flex-1" onPress={() => review(worker, gigId, true, claim.reward)} />
                <Button title="Tolak" variant="danger" className="flex-1" onPress={() => review(worker, gigId, false, claim.reward)} />
              </View>
            </Card>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
