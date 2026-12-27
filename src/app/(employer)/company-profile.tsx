import { useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import BackButton from '@/components/BackButton';
import { WalletTopUpModal } from '@/components/WalletTopUpModal';
import { WalletWithdrawModal } from '@/components/WalletWithdrawModal';
import { OWNER_EMAIL } from '@/constants/owner';
import { useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';

export default function CompanyProfileScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const balance = useAppStore((s) => s.balance);
  const transactions = useAppStore((s) => s.transactions);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const logout = useAppStore((s) => s.logout);
  const login = useAppStore((s) => s.login);
  const isOwner = user?.email.trim().toLowerCase() === OWNER_EMAIL;
  const [companyName, setCompanyName] = useState(user?.name ?? '');
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [topUpVisible, setTopUpVisible] = useState(false);
  const [withdrawVisible, setWithdrawVisible] = useState(false);

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-slate-950">
      <ScrollView contentContainerClassName="px-5 pb-16 pt-6" keyboardShouldPersistTaps="handled">
        <BackButton className="mb-4" />
        <View className="flex-row items-center gap-3 mb-6">
          <View className="h-24 w-24 items-center justify-center rounded-full bg-primary border-2 border-slate-700">
            <Text className="text-5xl font-black text-slate-950">
              {user?.name?.charAt(0).toUpperCase() ?? 'P'}
            </Text>
          </View>
          <View className="flex-1 min-w-0">
            <Text className="text-2xl font-black text-slate-100 leading-tight">
              {user?.name ?? 'Perusahaan'}
            </Text>
            <Text className="mt-0.5 text-sm text-slate-400">{user?.email ?? '-'}</Text>
          </View>
        </View>

        <Text className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-3">
          Profil Perusahaan
        </Text>
        <View className="space-y-3">
          <Input label="Nama perusahaan" value={companyName} onChangeText={setCompanyName} placeholder="PT Contoh Sejahtera" />
          <Input label="Industri" value={industry} onChangeText={setIndustry} placeholder="Teknologi, F&B, Retail..." />
          <Input label="Lokasi" value={location} onChangeText={setLocation} placeholder="Jakarta" />
          <Input label="Deskripsi singkat" value={description} onChangeText={setDescription} placeholder="Tentang perusahaan kamu..." multiline numberOfLines={4} />
          <Input label="Website (opsional)" value={website} onChangeText={setWebsite} placeholder="https://contoh.id" keyboardType="default" />
        </View>

        <Button
          title="Simpan profil"
          className="mt-6 w-full"
          onPress={() => {
            if (companyName.trim()) updateProfile({ name: companyName.trim(), email: user?.email ?? 'pengguna@nyambikerja.id' });
            Alert.alert('Profil Tersimpan', 'Profil perusahaan Anda telah diperbarui.');
          }}
        />

        {/* ============ DOMPEL ============ */}
        <Card className="mt-8 p-5">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-sm font-bold text-slate-300 uppercase tracking-wider">Dompet Perusahaan</Text>
            <Text className="text-xs font-bold text-primary">{formatRupiah(balance)}</Text>
          </View>
          <Text className="text-sm text-slate-400 mb-4">Saldo untuk top-up dan pembayaran boost lowongan pekerjaan.</Text>
          <View className="mt-4 gap-2">
            <Button title="Top-up Saldo" className="flex-1" onPress={() => setTopUpVisible(true)} />
            <Button title="Tarik Saldo" variant="outline" className="flex-1 border-red-500 text-red-500 dark:text-red-400" onPress={() => setWithdrawVisible(true)} />
          </View>

          <Text className="mt-6 text-sm font-bold text-slate-300 uppercase tracking-wider">Riwayat Transaksi</Text>
          {transactions.length === 0 ? (
            <Text className="text-sm text-slate-500 text-center py-4">Belum ada transaksi.</Text>
          ) : (
            <View className="space-y-2">
              {transactions.map((tx) => (
                <Card key={tx.id} className="p-3">
                  <View className="flex-row items-center justify-between gap-3">
                    <View className="flex-1">
                      <Text className="font-semibold text-slate-100">{tx.description}</Text>
                      <Text className="mt-0.5 text-xs text-slate-400">{tx.date}</Text>
                    </View>
                    <Text className={`text-xs font-bold ${tx.kind === 'credit' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {tx.kind === 'credit' ? '+' : '-'}{formatRupiah(tx.amount)}
                    </Text>
                  </View>
                </Card>
              ))}
            </View>
          )}
        </Card>

        <Button title="Kelola lowongan saya" variant="outline" className="mt-6 w-full" onPress={() => router.push('/(employer)/jobs')} />
        <Button title="Pengaturan" variant="outline" className="mt-3 w-full" onPress={() => router.push('/(employer)/settings')} />
        {isOwner ? (
          <Button
            title="Masuk sebagai Admin"
            className="mt-3 w-full"
            onPress={() => login({ name: user?.name ?? 'Admin', email: user?.email ?? OWNER_EMAIL, role: 'admin' })}
          />
        ) : null}
        <Button title="Keluar akun" variant="danger" className="mt-3 w-full" onPress={logout} />

        <WalletTopUpModal
          visible={topUpVisible}
          onClose={() => setTopUpVisible(false)}
          onSuccess={() => Alert.alert('Top-up berhasil', 'Saldo perusahaan telah bertambah dan siap digunakan untuk boost.')}
        />
        <WalletWithdrawModal
          visible={withdrawVisible}
          onClose={() => setWithdrawVisible(false)}
          onSuccess={() => Alert.alert('Penarikan berhasil', 'Saldo telah ditarik dan akan disalurkan ke rekening tujuan.')}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
