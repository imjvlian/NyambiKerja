import Constants from 'expo-constants';
import { useState } from 'react';
import { Alert, Platform, Text } from 'react-native';
import { demoAdsAvailable, inspectAds } from '@/lib/demoAds';
import { useAppStore } from '@/store/useAppStore';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

export function AdminAds() {
  const user = useAppStore(s => s.user);
  const [busy, setBusy] = useState(false);
  if (Platform.OS !== 'android' || user?.role !== 'admin' || !user.authId ||
      process.env.EXPO_PUBLIC_APP_ENV === 'production') return null;
  const unit: string | undefined = Constants.expoConfig?.extra?.admobPreview?.rewarded;
  const account = user.authId;
  function current() {
    const active = useAppStore.getState().user;
    return active?.role === 'admin' && active.authId === account;
  }
  async function open(tool: 'inspector' | 'unit') {
    if (busy || !current()) return;
    setBusy(true);
    try {
      const opened = await inspectAds(tool, unit, current);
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
        {!!unit && <Button variant="outline" title="Periksa unit Rewarded" disabled={busy} onPress={() => void open('unit')} />}
      </>}
    </Card>
  );
}
