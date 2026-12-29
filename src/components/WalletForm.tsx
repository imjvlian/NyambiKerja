import { SnapCheckout } from './SnapCheckout';
import { startCheckout, type PendingPayment } from '@/lib/midtrans';
import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { refreshWallet, useAppStore } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';
import {
  maskedDestination, MIN_WITHDRAWAL, parseWalletAmount, validWithdrawal, WITHDRAWAL_METHODS,
} from '@/utils/walletInput';

export interface WalletModalProps {
  visible: boolean;
  resume?: PendingPayment;
  onClose: () => void;
  onSuccess?: () => void;
}

type Props = Omit<WalletModalProps, 'visible'> & { mode: 'topup' | 'withdraw' };

const field = 'min-h-12 rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900 dark:border-slate-700 dark:text-white';
const label = 'font-bold text-slate-900 dark:text-white';
const hint = 'text-sm leading-5 text-slate-600 dark:text-slate-300';

export function WalletForm({ mode, onClose, onSuccess, resume }: Props) {
  const [checkout, setCheckout] = useState(resume);
  const withdraw = mode === 'withdraw';
  const methods = withdraw ? WITHDRAWAL_METHODS : ['Midtrans Snap Sandbox'];
  const balance = useAppStore(s => s.balance);
  const ready = useAppStore(s => s.walletSync === 'ready');
  const user = useAppStore(s => s.user);
  const insets = useSafeAreaInsets();
  const [method, setMethod] = useState(methods[0]);
  const [amount, setAmount] = useState('');
  const [digits, setDigits] = useState('');
  const [quote, setQuote] = useState<{ balance: number; owner: string }>();
  const review = !!quote;
  const changed = review && (quote.balance !== balance || quote.owner !== user?.authId);
  const [failed, setFailed] = useState(false);
  const submitted = useRef(false);
  const operation = useRef('');
  const [busy, setBusy] = useState(false);

  const nominal = parseWalletAmount(amount);
  const target = maskedDestination(method, digits);
  const valid = withdraw ? validWithdrawal(nominal, target, balance) : nominal >= 10000 && nominal <= 10000000;
  const presets = withdraw ? [10000, 25000, 50000] : user?.role === 'employer'
    ? [100000, 500000, 1000000, 5000000] : [10000, 50000, 100000];
  const title = withdraw ? 'Tarik saldo' : 'Isi saldo';
  const nextBalance = withdraw ? balance - nominal : balance + nominal;
  const amountError = !nominal ? 'Masukkan rupiah bulat, misalnya 50.000.'
    : withdraw && nominal < MIN_WITHDRAWAL ? 'Penarikan minimal ' + formatRupiah(MIN_WITHDRAWAL) + '.'
    : withdraw && nominal > balance ? 'Saldo tersedia tidak mencukupi.'
    : !withdraw && !valid ? 'Isi saldo sandbox Rp10.000 hingga Rp10.000.000.' : '';

  async function submit() {
    if (submitted.current || !review || !valid || changed || !ready) return;
    submitted.current = true;
    setBusy(true);
    const state = useAppStore.getState();
    let ok = false;
    try {
      if (user?.authId && state.user?.authId === quote.owner && quote.balance === state.balance && state.walletSync === 'ready') {
        if (withdraw) ok = await state.withdrawBalance(nominal, target, 'Penarikan saldo', operation.current);
        else {
          setCheckout(await startCheckout(user.authId, nominal, operation.current));
          return;
        }
      }
    } catch {
      // An interrupted launch can be resumed from the wallet.
    } finally {
      setBusy(false);
    }
    if (!ok) {
      setFailed(true);
      submitted.current = false;
      return;
    }
    onClose();
    if (withdraw) onSuccess?.();
  }

  if (checkout) return <SnapCheckout order={checkout} onClose={onClose} />;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={busy ? undefined : onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end bg-black/60">
        <Pressable accessibilityLabel="Tutup formulir" disabled={busy} onPress={onClose} className="absolute inset-0" />
        <View className="max-h-[94%] rounded-t-3xl bg-white dark:bg-slate-900">
          <ScrollView key={review ? 'review' : 'edit'} keyboardShouldPersistTaps="handled"
            contentContainerClassName="gap-3 px-5 pt-3" contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) }}>
            <View className="flex-row items-center justify-between">
              <Text className="flex-1 text-xl font-black text-slate-900 dark:text-white">
                {review ? 'Tinjau transaksi' : title}
              </Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Tutup" disabled={busy} onPress={onClose}
                className="h-11 w-11 items-center justify-center">
                <Ionicons name="close" size={24} color="#94a3b8" />
              </Pressable>
            </View>
            <Text className={hint}>{withdraw ? 'Simulasi tanpa transfer dana.' : 'Midtrans Sandbox · Gunakan data uji. Saldo simulasi bertambah setelah verifikasi.'}</Text>
            {!ready && <Button title="Perbarui saldo" variant="outline" disabled={busy} onPress={() => void refreshWallet()} />}
            <View className="gap-1 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 p-4">
              <Text className="text-sm font-semibold text-slate-600 dark:text-slate-300">{review ? title : 'Saldo tersedia'}</Text>
              <Text className="text-2xl font-black text-lime-800 dark:text-primary" numberOfLines={1} adjustsFontSizeToFit>
                {formatRupiah(review ? nominal : balance)}
              </Text>
            </View>
            {review ? (
              <>
                <Text className={label}>{withdraw ? 'Tujuan' : 'Metode pembayaran'}</Text>
                <Text className={hint}>{withdraw ? target : method}</Text>
                {withdraw && <Text className={hint}>Saldo ditahan selama peninjauan dan dikembalikan jika ditolak.</Text>}
                <Text className={label}>{withdraw ? 'Saldo setelah pengajuan' : 'Saldo setelah pembayaran berhasil'}</Text>
                <Text className={hint}>{valid ? formatRupiah(nextBalance) : 'Periksa kembali nominal transaksi.'}</Text>
                {failed && <Text accessibilityRole="alert" className="text-red-700 dark:text-red-300">
                  {withdraw ? 'Belum terkonfirmasi. Periksa riwayat sebelum mencoba lagi.' : 'Pembayaran gagal dibuka. Periksa status di Dompet.'}
                </Text>}
                {changed && !busy && <Text accessibilityRole="alert" className={hint}>Saldo atau akun berubah. Tinjau ulang rincian.</Text>}
                <Button title={busy ? 'Memproses…' : withdraw ? 'Konfirmasi penarikan' : 'Pilih metode pembayaran'} disabled={!valid || busy || changed || !ready} onPress={submit} />
                <Button title="Ubah rincian" disabled={busy} variant="outline" onPress={() => setQuote(undefined)} />
              </>
            ) : (
              <>
                <Text className={label}>Nominal (Rp)</Text>
                <TextInput accessibilityLabel="Nominal rupiah" keyboardType="number-pad" value={amount}
                  placeholder="Contoh 50000" placeholderTextColor="#94a3b8" className={field} onChangeText={setAmount} />
                {amount && amountError ? (
                  <Text accessibilityLiveRegion="polite" className="text-red-700 dark:text-red-300">{amountError}</Text>
                ) : (
                  <Text className={hint}>{nominal ? formatRupiah(nominal) : withdraw
                    ? 'Minimum ' + formatRupiah(MIN_WITHDRAWAL) : 'Pilih atau masukkan nominal.'}</Text>
                )}
                <View className="flex-row flex-wrap gap-2">
                  {presets.map(value => (
                    <Pressable key={value} accessibilityRole="button" disabled={withdraw && value > balance}
                      onPress={() => setAmount(String(value))}
                      className="min-h-11 justify-center rounded-xl bg-slate-100 px-3 dark:bg-slate-800 disabled:opacity-40">
                      <Text className={label}>{formatRupiah(value)}</Text>
                    </Pressable>
                  ))}
                </View>
                {!withdraw ? <Text className={hint}>QRIS, virtual account, dan lainnya</Text> : (
                  <>
                    <Text className={label}>Bank atau dompet digital</Text>
                    <View className="flex-row flex-wrap gap-2">
                      {methods.map(option => (
                        <Pressable key={option} accessibilityRole="radio" accessibilityState={{ checked: method === option }}
                          onPress={() => setMethod(option)} className={`min-h-11 justify-center rounded-full px-4 ${method === option
                            ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}>
                          <Text className={method === option ? 'font-bold text-slate-950' : label}>{option}</Text>
                        </Pressable>
                      ))}
                    </View>
                    <Text className={label}>4 digit tujuan simulasi</Text>
                    <TextInput accessibilityLabel="4 digit tujuan simulasi" keyboardType="number-pad" autoComplete="off"
                      value={digits} onChangeText={text => setDigits(/^\d{0,4}$/.test(text) ? text : '')} placeholder="Contoh 1234" placeholderTextColor="#94a3b8" className={field} />
                    <Text className={hint}>{target || 'Gunakan 4 digit contoh. Hindari rekening asli.'}</Text>
                  </>
                )}
                <Button title="Tinjau transaksi" disabled={!valid || !ready || !user?.authId} onPress={() => {
                  if (!user?.authId) return;
                  Keyboard.dismiss();
                  setFailed(false);
                  operation.current = Date.now() + '-' + Math.random().toString(36).slice(2);
                  setQuote({ balance, owner: user.authId });
                }} />
              </>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
