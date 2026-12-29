import { closeAccount as logout } from '@/lib/accountSession';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { SwitchToggle } from '@/components/ui/SwitchToggle';
import { BOOST_PACKAGES } from '@/data/options';
import { useAppStore } from '@/store/useAppStore';
import { NotificationPreferences } from '@/components/NotificationPreferences';
import { AboutCard } from '@/components/LegalLinks';

export default function AdminSettingsScreen() {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const [feePercent, setFeePercent] = useState('5');
  const [workerShare, setWorkerShare] = useState('60');
  const [dailyAdCap, setDailyAdCap] = useState('30');
  const [minWithdrawal, setMinWithdrawal] = useState('10000');
  const [boostPrices, setBoostPrices] = useState<Record<string, string>>(() =>
    Object.fromEntries(BOOST_PACKAGES.map((p) => [p.id, String(p.price)])),
  );
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [maintenance, setMaintenance] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView contentContainerClassName="px-5 pb-10 pt-6" keyboardShouldPersistTaps="handled">
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Pengaturan</Text>
        <Button title="Ubah kata sandi" className="my-4" variant="outline" onPress={() => router.push('/change-password')} />
        <Button title="Penghapusan akun" className="mb-4" variant="outline" onPress={() => router.push('/delete-account')} />
        <View className="gap-3">
          <AboutCard />
          <NotificationPreferences />
        </View>
        <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
          Selain tema, opsi di bawah hanya untuk simulasi.
        </Text>

        <View className="mt-5 gap-3">
          <Card>
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="font-bold text-slate-900 dark:text-white">Tema gelap</Text>
              </View>
              <SwitchToggle value={theme === 'dark'} onValueChange={(v) => setTheme(v ? 'dark' : 'light')} accessibilityLabel="Tema gelap" />
            </View>
          </Card>

          <Card>
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="font-bold text-slate-900 dark:text-white">Pendaftaran akun</Text>
              </View>
              <SwitchToggle value={registrationOpen} onValueChange={setRegistrationOpen} accessibilityLabel="Pendaftaran pengguna baru" />
            </View>
          </Card>

          <Card>
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="font-bold text-slate-900 dark:text-white">Mode pemeliharaan</Text>
              </View>
              <SwitchToggle value={maintenance} onValueChange={setMaintenance} accessibilityLabel="Mode pemeliharaan" />
            </View>
          </Card>
        </View>

        <Card className="mt-5 gap-4">
          <Text className="font-bold text-slate-900 dark:text-white">Imbalan iklan</Text>
          <View className="gap-1.5">
            <Input label="Persentase untuk pekerja (%)" value={workerShare} onChangeText={setWorkerShare} placeholder="60" keyboardType="numeric" />
          </View>
          <Input label="Batas tayangan per hari" value={dailyAdCap} onChangeText={setDailyAdCap} placeholder="30" keyboardType="numeric" />
          <Input label="Minimum penarikan (Rp)" value={minWithdrawal} onChangeText={setMinWithdrawal} placeholder="10000" keyboardType="numeric" />
        </Card>

        <Card className="mt-3 gap-4">
          <Text className="font-bold text-slate-900 dark:text-white">Komisi dan harga Boost</Text>
          <Input label="Komisi platform (%)" value={feePercent} onChangeText={setFeePercent} placeholder="5" keyboardType="numeric" />
          {BOOST_PACKAGES.map((pkg) => (
            <Input
              key={pkg.id}
              label={`Boost ${pkg.days} hari (Rp)`}
              value={boostPrices[pkg.id] ?? ''}
              onChangeText={(v) => setBoostPrices((m) => ({ ...m, [pkg.id]: v }))}
              placeholder={String(pkg.price)}
              keyboardType="numeric"
            />
          ))}
        </Card>

        <Card className="mt-3 gap-4">
          <Text className="font-bold text-slate-900 dark:text-white">Pengumuman</Text>
          <Input
            label="Isi pengumuman"
            value={announcement}
            onChangeText={setAnnouncement}
            placeholder="Pemeliharaan Minggu, 02.00 WIB"
            multiline
            numberOfLines={3}
          />
          <Button
            title="Pratinjau pengumuman"
            variant="outline"
            onPress={() => Alert.alert('Pratinjau pengumuman', announcement.trim() || 'Isi pengumuman terlebih dahulu.')}
          />
        </Card>

        <Button title="Pratinjau pengaturan" className="mt-6" onPress={() => Alert.alert('Pratinjau', 'Nilai simulasi hanya berlaku selama layar ini terbuka.')} />
        <Button title="Keluar akun" variant="danger" className="mt-3" onPress={logout} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
