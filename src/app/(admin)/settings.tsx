import { closeAccount as logout } from '@/lib/accountSession';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { SwitchToggle } from '@/components/ui/SwitchToggle';
import { BOOST_PACKAGES } from '@/data/options';
import { useAppStore } from '@/store/useAppStore';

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
        <Text className="text-2xl font-black text-slate-900 dark:text-white">Pengaturan Aplikasi</Text>
        <Text className="mt-1 text-sm text-slate-500 dark:text-slate-300">
          Tema berlaku di perangkat ini. Pengaturan lain hanya untuk pratinjau dan belum mengubah server.
        </Text>

        <View className="mt-5 gap-3">
          <Card>
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="font-bold text-slate-900 dark:text-white">Tema Aplikasi</Text>
                <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">Saat ini: {theme === 'dark' ? 'Gelap' : 'Terang'}</Text>
              </View>
              <SwitchToggle value={theme === 'dark'} onValueChange={(v) => setTheme(v ? 'dark' : 'light')} accessibilityLabel="Tema aplikasi" />
            </View>
          </Card>

          <Card>
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="font-bold text-slate-900 dark:text-white">Pendaftaran Pengguna Baru</Text>
                <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">Izinkan akun pencari dan pemberi kerja baru mendaftar</Text>
              </View>
              <SwitchToggle value={registrationOpen} onValueChange={setRegistrationOpen} accessibilityLabel="Pendaftaran pengguna baru" />
            </View>
          </Card>

          <Card>
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="font-bold text-slate-900 dark:text-white">Mode Pemeliharaan</Text>
                <Text className="mt-0.5 text-sm text-slate-500 dark:text-slate-300">Tampilkan pemberitahuan pemeliharaan kepada pengguna</Text>
              </View>
              <SwitchToggle value={maintenance} onValueChange={setMaintenance} accessibilityLabel="Mode pemeliharaan" />
            </View>
          </Card>
        </View>

        <Card className="mt-5 gap-4">
          <Text className="font-bold text-slate-900 dark:text-white">Reward Iklan Dinamis</Text>
          <Text className="text-sm leading-5 text-slate-500 dark:text-slate-300">
            Imbalan pekerja dihitung dari nilai iklan yang diterima platform pada setiap penontonan.
            Platform memperoleh selisihnya secara proporsional, sehingga tetap untung berapa pun nilai iklannya.
          </Text>
          <View className="gap-1.5">
            <Input label="Persentase untuk pekerja (%)" value={workerShare} onChangeText={setWorkerShare} placeholder="60" keyboardType="numeric" />
            <Text className="text-xs text-slate-400">Sisa persentase menjadi pendapatan platform.</Text>
          </View>
          <Input label="Batas penontonan per hari (kali)" value={dailyAdCap} onChangeText={setDailyAdCap} placeholder="30" keyboardType="numeric" />
          <Input label="Batas minimum penarikan saldo (Rp)" value={minWithdrawal} onChangeText={setMinWithdrawal} placeholder="10000" keyboardType="numeric" />
        </Card>

        <Card className="mt-3 gap-4">
          <Text className="font-bold text-slate-900 dark:text-white">Komisi & Harga Boost</Text>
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
          <Text className="font-bold text-slate-900 dark:text-white">Pengumuman untuk Pengguna</Text>
          <Input
            label="Isi pengumuman"
            value={announcement}
            onChangeText={setAnnouncement}
            placeholder="Contoh: Pemeliharaan terjadwal Minggu pukul 02.00 WIB."
            multiline
            numberOfLines={3}
          />
          <Button
            title="Kirim Pengumuman"
            variant="outline"
            onPress={() => Alert.alert('Pengumuman Terkirim', announcement.trim() ? 'Pengumuman Anda telah dikirim ke seluruh pengguna.' : 'Silakan isi teks pengumuman terlebih dahulu.')}
          />
        </Card>

        <Button title="Pratinjau pengaturan" className="mt-6" onPress={() => Alert.alert('Pratinjau', 'Nilai simulasi hanya berlaku selama layar ini terbuka.')} />
        <Button title="Keluar Akun" variant="danger" className="mt-3" onPress={logout} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
