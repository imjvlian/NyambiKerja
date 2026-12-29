import { useEffect, useState } from 'react';
import { Image, Pressable, Text } from 'react-native';
import { clientFor } from '@/lib/media';
import { supabaseConfig } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';

async function readProof(account: string, id: string, signal: AbortSignal) {
  const client = await clientFor(account);
  const { data } = await client.auth.getSession();
  if (data.session?.user.id !== account) throw Error('Session changed');
  const config = supabaseConfig(process.env.EXPO_PUBLIC_SUPABASE_URL, process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const response = await fetch(config.endpoint + '/functions/v1/nyambi-images', {
    method: 'POST', signal, headers: {
      apikey: config.key, authorization: 'Bearer ' + data.session.access_token,
      'x-purpose': 'proof', 'x-action': 'preview', 'x-image-id': id,
    },
  });
  if (!response.ok) throw Error('Proof unavailable');
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(Error('Cannot read image'));
    reader.readAsDataURL(blob);
  });
}

export function PrivateProof({ id }: { id: string }) {
  const account = useAppStore(s => s.user?.authId);
  const [uri, setUri] = useState('');
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!account || !attempt) return;
    const controller = new AbortController();
    const { signal } = controller;
    readProof(account, id, signal).then(value => {
      if (!signal.aborted) setUri(value);
    }).catch(() => { if (!signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [id, account, attempt]);
  if (uri) return <Image accessibilityLabel="Bukti tugas" source={{ uri }} resizeMode="contain" className="h-64 w-full rounded-xl" />;
  const loading = !!attempt && !failed;
  return (
    <Pressable accessibilityRole="button" disabled={loading} onPress={() => { setFailed(false); retry(n => n + 1); }}
      className="min-h-14 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
      <Text className="font-bold text-lime-800 dark:text-primary">{loading ? 'Memuat…' : failed ? 'Gagal membuka bukti. Coba lagi' : 'Lihat bukti privat'}</Text>
    </Pressable>
  );
}
