import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { clientFor } from '@/lib/media';
import { useAppStore } from '@/store/useAppStore';

const titles = {
  none: 'Sebelum mengajukan',
  pending: 'Menunggu persetujuan',
  approved: 'Disetujui, menunggu penghapusan',
  rejected: 'Permintaan ditolak',
};
type RequestState = { status: keyof typeof titles; requested_at: string | null };
type Entry = RequestState & { user_id: string; display_name: string; role: string; requested_at: string };
type Action = 'status' | 'request' | 'cancel' | 'approve' | 'reject';

export default function DeleteAccountScreen() {
  const user = useAppStore(s => s.user);
  if (!user?.authId) return null;
  return <Requests key={user.authId} owner={user.authId} admin={user.role === 'admin'} />;
}

function Requests({ owner, admin }: { owner: string; admin: boolean }) {
  const [current, setCurrent] = useState<RequestState>();
  const [queue, setQueue] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(true);
  const [failed, setFailed] = useState(false);
  const locked = useRef(false);
  const generation = useRef(0);

  const run = useCallback(async (action: Action, entry?: Entry) => {
    const version = generation.current;
    const active = () => version === generation.current && useAppStore.getState().user?.authId === owner;
    if (locked.current || !active()) return;
    locked.current = true;
    setBusy(true);
    setFailed(false);
    try {
      const client = await clientFor(owner);
      if (!active()) return;
      if (entry) {
        await client.rpc('account_deletion_review', {
          target_id: entry.user_id, submitted_at: entry.requested_at, decision: action,
        }).throwOnError();
      }
      if (!active()) return;
      const result = await client.rpc('account_deletion_request', { action: entry ? 'status' : action }).throwOnError();
      if (!active()) return;
      if (!Object.hasOwn(titles, result.data?.status)) throw new Error('Invalid request status');
      setCurrent(result.data);
      if (admin) {
        const rows = await client.rpc('account_deletion_queue').throwOnError();
        if (active()) setQueue(rows.data ?? []);
      }
    } catch {
      if (active()) setFailed(true);
    } finally {
      if (active()) {
        locked.current = false;
        setBusy(false);
      }
    }
  }, [admin, owner]);

  useFocusEffect(useCallback(() => {
    void run('status');
    return () => {
      generation.current++;
      locked.current = false;
    };
  }, [run]));

  function confirm(action: Exclude<Action, 'status'>, entry?: Entry) {
    const version = generation.current;
    const label = { request: 'Ajukan', cancel: 'Batalkan', approve: 'Setujui', reject: 'Tolak' }[action];
    Alert.alert(label + ' permintaan?', entry
      ? entry.display_name + ' · ' + entry.user_id
      : action === 'cancel' ? 'Akun Anda akan tetap aktif.' : 'Admin akan meninjau permintaan Anda.', [
      { text: 'Kembali', style: 'cancel' },
      { text: label, style: 'destructive', onPress: () => {
        if (version === generation.current) void run(action, entry);
      } },
    ]);
  }

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-950" contentContainerClassName="gap-4 px-5 pt-6 pb-12">
      <ScreenHeading title={admin ? 'Penghapusan akun' : 'Hapus akun'} />
      {failed ? (
        <Card className="gap-4">
          <Text className="text-slate-900 dark:text-white">Status belum dapat dipastikan. Periksa koneksi dan muat ulang.</Text>
          <Button title="Muat ulang" onPress={() => void run('status')} />
        </Card>
      ) : current && (
        <>
          <Card className="gap-3">
            {admin && <Text className="font-bold text-lime-800 dark:text-primary">Akun saya</Text>}
            <Text className="text-lg font-bold text-slate-900 dark:text-white">{titles[current.status]}</Text>
            {current.requested_at && <Text className="text-slate-600 dark:text-slate-300">
              Diajukan {new Date(current.requested_at).toLocaleDateString('id-ID')}
            </Text>}
            <Text className="leading-6 text-slate-600 dark:text-slate-300">
              {current.status === 'pending' ? 'Akun tetap aktif. Anda dapat membatalkan sebelum admin menyetujui permintaan.'
                : current.status === 'approved' ? 'Admin akan memproses penghapusan permanen. Permintaan tidak dapat dibatalkan.'
                : 'Selesaikan pekerjaan dan periksa saldo Anda. Setelah akun dihapus, akses, profil, dan dokumen tidak dapat dipulihkan.'}
            </Text>
            {current.status === 'pending'
              ? <Button title="Batalkan permintaan" variant="outline" disabled={busy} onPress={() => confirm('cancel')} />
              : current.status !== 'approved' && <Button title="Ajukan penghapusan" variant="danger" disabled={busy} onPress={() => confirm('request')} />}
          </Card>
          {admin && <>
            <Text className="text-lg font-bold text-slate-900 dark:text-white">Antrean admin ({queue.length})</Text>
            {queue.length > 0 && <Text className="text-slate-600 dark:text-slate-300">Periksa saldo, pekerjaan, dan dokumen sebelum menyetujui. Penghapusan diproses terpisah.</Text>}
            {queue.map(row => (
              <Card key={row.user_id} className="gap-2">
                <Text className="font-bold text-slate-900 dark:text-white">{row.display_name} · {row.role === 'admin' ? 'Admin' : row.role === 'employer' ? 'Perusahaan' : 'Pekerja'}</Text>
                <Text selectable className="text-sm text-slate-600 dark:text-slate-300">{row.user_id}</Text>
                <Text className="text-slate-600 dark:text-slate-300">{titles[row.status]} · {new Date(row.requested_at).toLocaleDateString('id-ID')}</Text>
                {row.status === 'pending' && row.user_id !== owner && <View className="mt-2 flex-row gap-3">
                  <Button className="flex-1" title="Tolak" variant="outline" disabled={busy} onPress={() => confirm('reject', row)} />
                  <Button className="flex-1" title="Setujui" disabled={busy} onPress={() => confirm('approve', row)} />
                </View>}
              </Card>
            ))}
          </>}
        </>
      )}
      {busy ? <Text className="text-center text-slate-600 dark:text-slate-300">Memeriksa status…</Text>
        : !failed && (admin || current?.status === 'pending') && <Button title="Perbarui status" variant="outline" onPress={() => void run('status')} />}
    </ScrollView>
  );
}
