import Constants from 'expo-constants';
import { useState } from 'react';
import { Alert, Platform, Text } from 'react-native';
import { demoAdsAvailable, inspectAds, setTestDevice } from '@/lib/demoAds';
import { Input } from './ui/Input';
import { useAppStore } from '@/store/useAppStore';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

export function AdminAds() {
  const user = useAppStore(s => s.user);
  const [busy, setBusy] = useState(false);
  const [device, setDevice] = useState('');
  const [editing, setEditing] = useState(false);
  if (Platform.OS !== 'android' || user?.role !== 'admin' || !user.authId ||
      process.env.EXPO_PUBLIC_APP_ENV === 'production') return null;
  const unit: string | undefined = Constants.expoConfig?.extra?.admobPreview?.rewarded;
  const account = user.authId;
  function current() {
    const active = useAppStore.getState().user;
    return active?.role === 'admin' && active.authId === account;
  }
  async function open(tool: 'inspector' | 'unit' | 'load' | 'register') {
    if (busy || !current()) return;
    setBusy(true);
    try {
      if (tool === 'register') {
        const saved = await setTestDevice(device, current);
        if (!current()) return;
        if (!saved) return Alert.alert('Periksa ID perangkat uji.');
        setDevice('');
        setEditing(false);
        Alert.alert('ID perangkat uji tersimpan', 'Buka Ad Inspector untuk memeriksa koneksi.');
        return;
      }
      const opened = await inspectAds(tool, unit, current);
      if (opened && tool === 'load' && current()) Alert.alert('Iklan uji berhasil dimuat.');
      if (!opened && current()) Alert.alert('Pemeriksaan belum tersedia', 'Periksa izin dan koneksi iklan.');
    } catch {
      if (current()) Alert.alert('Pemeriksaan gagal', 'Periksa koneksi dan pendaftaran perangkat uji di AdMob.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card className="gap-3">
      <Text className="font-bold text-slate-900 dark:text-white">AdMob · Iklan uji</Text>
      <Text className="text-sm text-slate-600 dark:text-slate-300">
        {!demoAdsAvailable ? 'Memerlukan APK dengan SDK AdMob.' :
          unit ? 'ID aplikasi dan unit terpasang. Tayangan memakai unit demo.' : 'Menggunakan ID contoh Google.'}
      </Text>
      {demoAdsAvailable && <>
        <Button variant="outline" title="Buka Ad Inspector" disabled={busy} onPress={() => void open('inspector')} />
        <Button variant="outline" title="Muat iklan uji" disabled={busy} onPress={() => void open('load')} />
        <Button variant="outline" title={editing ? 'Batal' : 'Atur perangkat uji'} disabled={busy}
          onPress={() => { setDevice(''); setEditing(!editing); }} />
        {editing && <>
          <Input label="ID perangkat uji dari SDK" value={device} onChangeText={setDevice} maxLength={32}
            secureTextEntry autoComplete="off" />
          <Button title="Simpan di perangkat" disabled={busy || device.length !== 32} onPress={() => void open('register')} />
        </>}
        {!!unit && <Button variant="outline" title="Periksa unit Rewarded" disabled={busy} onPress={() => void open('unit')} />}
      </>}
    </Card>
  );
}
