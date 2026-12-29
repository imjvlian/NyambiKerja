import { useAccentColor } from '@/hooks/useAccentColor';
import { checkCheckout, type PendingPayment } from '@/lib/midtrans';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { printAsync } from 'expo-print';
import { receiptHtml, receiptNumber } from '@/utils/receipt';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Alert, AppState, FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { WalletTopUpModal } from '@/components/WalletTopUpModal';
import { WalletWithdrawModal } from '@/components/WalletWithdrawModal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeading } from '@/components/ui/ScreenHeading';
import { refreshWallet, useAppStore } from '@/store/useAppStore';
import type { WalletTransaction } from '@/types';
import { formatRupiah } from '@/utils/format';
import { walletFilters, walletHistory, walletLabels, walletTotals, type WalletFilter } from '@/utils/walletHistory';

function timestamp(at: number) {
  return new Date(at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row flex-wrap justify-between gap-x-3 gap-y-1">
      <Text className="text-sm text-slate-600 dark:text-slate-400">{label}</Text>
      <Text selectable className="text-sm font-semibold text-slate-900 dark:text-white">{value}</Text>
    </View>
  );
}

function TransactionRow({ item, hidden }: { item: WalletTransaction; hidden: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const [printing, setPrinting] = useState(false);
  const printLock = useRef(false);
  async function printReceipt() {
    if (hidden || printLock.current) return;
    printLock.current = true;
    setPrinting(true);
    try {
      await printAsync({ html: receiptHtml(item) });
    } catch {
      Alert.alert('Bukti belum dicetak', 'Pencetakan dibatalkan atau tidak tersedia.');
    } finally {
      setPrinting(false);
      printLock.current = false;
    }
  }
  const credit = item.kind === 'credit';
  const status = item.status ?? 'approved';
  const successful = status === 'approved';
  const sign = successful ? (credit ? '+' : '−') : '';
  const date = item.createdAt ? timestamp(item.createdAt) : item.date;
  return (
    <Card className="mb-3">
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
        onPress={() => setExpanded(!expanded)} className="min-h-11 gap-2 active:opacity-70">
        <View className="flex-row items-center gap-2">
          <Text numberOfLines={expanded ? undefined : 2} className="flex-1 font-bold text-slate-900 dark:text-white">
            {item.description}
          </Text>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color="#8491a5" />
        </View>
        <View className="flex-row flex-wrap items-center justify-between gap-2">
          <Text className={credit && successful
            ? 'text-base font-bold tabular-nums text-lime-800 dark:text-primary'
            : 'text-base font-bold tabular-nums text-slate-900 dark:text-white'}>
            {hidden ? '••••••' : sign + formatRupiah(item.amount)}
          </Text>
          {successful ? <Text className="text-xs text-slate-600 dark:text-slate-400">{date}</Text> : (
            <Badge label={walletLabels[status]} variant={status === 'pending' ? 'warning' : 'error'} />
          )}
        </View>
      </Pressable>
      {expanded && (
        <View className="mt-3 gap-2 border-t border-slate-200 pt-3 dark:border-slate-700">
          <Detail label="Status" value={walletLabels[status]} />
          {!successful && <Detail label="Diajukan" value={date} />}
          {!!item.reviewedAt && <Detail label="Ditinjau" value={timestamp(item.reviewedAt)} />}
          {!!item.method && <Detail label="Metode" value={item.method} />}
          {!!item.target && <Detail label="Tujuan" value={hidden ? '••••••' : item.target} />}
          {!!item.reason && <Detail label="Alasan penolakan" value={item.reason} />}
          {item.balanceAfter != null && (
            <Detail label={!successful || item.reviewedAt ? 'Saldo saat pengajuan' : 'Saldo setelah transaksi'}
              value={hidden ? '••••••' : formatRupiah(item.balanceAfter)} />
          )}
          <Detail label="Referensi" value={item.id} />
          {!!item.paymentRef && <Detail label="Pesanan Midtrans" value={'NK-' + item.paymentRef} />}
          <Detail label="Nomor bukti" value={receiptNumber(item)} />
          {!hidden && <Button variant="outline" disabled={printing}
            title={printing ? 'Menyiapkan bukti…' : 'Cetak atau simpan PDF'} onPress={printReceipt} />}
        </View>
      )}
    </Card>
  );
}

export default function WalletScreen() {
  const account = useAppStore(s => s.user?.authId);
  return <AccountWallet key={account} account={account} />;
}

function AccountWallet({ account }: { account?: string }) {
  const accent = useAccentColor();
  const employer = useAppStore(s => s.user?.role === 'employer');
  const sync = useAppStore(s => s.user?.authId && s.walletSync);
  const balance = useAppStore(s => s.balance);
  const transactions = useAppStore(s => s.transactions);
  const [modal, setModal] = useState<'topup' | 'withdraw'>();
  const [hidden, setHidden] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<WalletFilter>('Semua');
  const [resume, setResume] = useState<PendingPayment>();
  const [pending, setPending] = useState<PendingPayment[]>([]);
  const [checking, setChecking] = useState(false);
  const [checkFailed, setCheckFailed] = useState(false);
  const revision = useRef(0);
  const check = useCallback(async () => {
    if (!account) return;
    const current = ++revision.current;
    setChecking(true);
    try {
      const orders = await checkCheckout(account);
      if (revision.current !== current) return;
      setPending(orders);
      setCheckFailed(false);
    } catch {
      if (revision.current === current) setCheckFailed(true);
    } finally {
      if (revision.current === current) {
        setChecking(false);
        void refreshWallet();
      }
    }
  }, [account]);

  useFocusEffect(useCallback(() => {
    if (modal) return;
    void check();
    const subscription = AppState.addEventListener('change', status => {
      if (status === 'active') void check();
    });
    return () => { revision.current++; subscription.remove(); };
  }, [check, modal]));

  const totals = useMemo(() => walletTotals(transactions), [transactions]);
  const rows = useMemo(() => walletHistory(transactions, filter, query), [transactions, filter, query]);
  const money = (value: number) => hidden ? '••••••' : formatRupiah(value);

  function reset() {
    setFilter('Semua');
    setQuery('');
  }

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-950">
      <FlatList data={rows} contentContainerClassName="px-5 pb-12 pt-6" keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled" renderItem={({ item }) => <TransactionRow item={item} hidden={hidden} />}
        ListHeaderComponent={(
          <View>
            <ScreenHeading title={employer ? 'Dompet perusahaan' : 'Dompet saya'} />
            {sync === 'failed' && <Pressable accessibilityRole="button" onPress={() => void refreshWallet()}
              className="min-h-11 justify-center"><Text className="font-bold text-lime-800 dark:text-primary">Saldo belum diperbarui. Coba lagi.</Text></Pressable>}
            <View className="mt-2 rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-4">
              <View className="flex-row items-center justify-between">
                <Text className="font-semibold text-slate-600 dark:text-slate-300">Saldo tersedia</Text>
                <Text className="rounded-full bg-lime-100 dark:bg-primary/15 px-3 py-1 text-xs font-bold text-lime-800 dark:text-primary">Simulasi</Text>
              </View>
              <View className="mb-3 mt-1 flex-row items-center gap-2">
                <Text numberOfLines={1} adjustsFontSizeToFit className="flex-1 text-3xl font-black tabular-nums text-slate-900 dark:text-white">
                  {sync === 'loading' ? 'Memuat…' : money(balance)}
                </Text>
                <Pressable accessibilityRole="button" accessibilityLabel={hidden ? 'Tampilkan nominal' : 'Sembunyikan nominal'}
                  onPress={() => setHidden(!hidden)} className="h-11 w-11 items-center justify-center rounded-full bg-lime-50 dark:bg-slate-800">
                  <Ionicons name={hidden ? 'eye-off-outline' : 'eye-outline'} size={21} color={accent} />
                </Pressable>
              </View>
              <View className="flex-row gap-3 border-t border-slate-200 dark:border-slate-700 pt-3">
                <View className="flex-1 gap-1">
                  <Text className="text-xs text-slate-600 dark:text-slate-300">Total masuk</Text>
                  <Text numberOfLines={1} adjustsFontSizeToFit className="text-base font-bold tabular-nums text-lime-800 dark:text-primary">
                    {money(totals.credit)}
                  </Text>
                </View>
                <View className="flex-1 gap-1">
                  <Text className="text-xs text-slate-600 dark:text-slate-300">Total keluar</Text>
                  <Text numberOfLines={1} adjustsFontSizeToFit className="text-base font-bold tabular-nums text-slate-900 dark:text-white">
                    {money(totals.debit)}
                  </Text>
                </View>
              </View>
              {totals.held > 0 && (
                <Text className="mt-3 text-sm text-amber-800 dark:text-amber-200">{money(totals.held)} ditahan untuk penarikan.</Text>
              )}
            </View>
            {(pending.length > 0 || checkFailed) && (
              <Card className="mt-3">
                <View className="flex-row items-center">
                  <Text className="flex-1 font-bold text-slate-900 dark:text-white">
                    {checkFailed ? 'Status belum tersedia' : 'Menunggu pembayaran'}
                  </Text>
                  <Pressable accessibilityRole="button" accessibilityLabel="Periksa status pembayaran"
                    disabled={checking} onPress={() => void check()}
                    className="min-h-11 min-w-11 flex-row items-center justify-end gap-1 disabled:opacity-50">
                    <Ionicons name="refresh" size={17} color={accent} />
                    <Text className="text-xs font-bold text-lime-800 dark:text-primary">
                      {checking ? 'Memeriksa…' : 'Cek status'}
                    </Text>
                  </Pressable>
                </View>
                {!checkFailed && pending.map(order => (
                  <Pressable key={order.id} accessibilityRole="button" disabled={checking}
                    className="min-h-12 flex-row items-center gap-2 border-t border-slate-200 py-2 active:opacity-60 dark:border-slate-700"
                    onPress={() => { setResume(order); setModal('topup'); }}>
                    <View className="flex-1 flex-row flex-wrap items-center gap-2">
                      <Text className="font-bold text-slate-900 dark:text-white">{money(order.amount)}</Text>
                      <Text className="text-xs text-slate-600 dark:text-slate-400">#{order.id.slice(-6).toUpperCase()}</Text>
                    </View>
                    <Text className="text-sm font-bold text-lime-800 dark:text-primary">Lanjut bayar</Text>
                    <Ionicons name="chevron-forward" size={16} color={accent} />
                  </Pressable>
                ))}
              </Card>
            )}
            <View className="mt-3 flex-row gap-3">
              <Button title="Isi saldo" disabled={!!sync && sync !== 'ready'} className="flex-1" onPress={() => setModal('topup')} />
              <Button title="Tarik saldo" disabled={!!sync && sync !== 'ready'} variant="outline" className="flex-1" onPress={() => setModal('withdraw')} />
            </View>
            {employer && (
              <Button title="Verifikasi bukti tugas" variant="outline" className="mt-3"
                onPress={() => router.push('/(employer)/proofs')} />
            )}
            <Text className="mb-3 mt-6 text-lg font-black text-slate-900 dark:text-white">Riwayat transaksi ({rows.length})</Text>
            <View className="flex-row items-center gap-2 rounded-2xl border border-slate-200 bg-white pl-3 dark:border-slate-700 dark:bg-slate-900">
              <Ionicons name="search" size={18} color="#8491a5" />
              <TextInput accessibilityLabel="Cari transaksi" placeholder="Cari transaksi atau referensi"
                placeholderTextColor="#8491a5" value={query} onChangeText={setQuery} autoCorrect={false}
                returnKeyType="search" className="min-h-12 flex-1 text-slate-900 dark:text-white" />
              {!!query && (
                <Pressable accessibilityRole="button" accessibilityLabel="Hapus pencarian" onPress={() => setQuery('')}
                  className="h-11 w-11 items-center justify-center">
                  <Ionicons name="close-circle" size={20} color="#8491a5" />
                </Pressable>
              )}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
              contentContainerClassName="gap-2 py-2">
              {walletFilters.map(label => (
                <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: filter === label }}
                  onPress={() => setFilter(label)} className="min-h-11 justify-center">
                  <Text className={`rounded-full px-3 py-2 text-sm font-bold ${filter === label
                    ? 'bg-primary text-slate-950' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}>
                    {label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}
        ListEmptyComponent={(
          <View className="items-center gap-2 py-6">
            <Text className="text-slate-600 dark:text-slate-300">
              {transactions.length ? 'Tidak ada transaksi yang cocok.' : 'Belum ada transaksi.'}
            </Text>
            {(!!query || filter !== 'Semua') && (
              <Pressable accessibilityRole="button" onPress={reset} className="min-h-11 justify-center">
                <Text className="font-bold text-lime-800 dark:text-primary">Atur ulang filter</Text>
              </Pressable>
            )}
          </View>
        )} />
      <WalletTopUpModal resume={resume} visible={modal === 'topup'} onClose={() => { setResume(undefined); setModal(undefined); }} />
      <WalletWithdrawModal visible={modal === 'withdraw'} onClose={() => setModal(undefined)}
        onSuccess={() => { reset(); Alert.alert('Menunggu persetujuan admin', 'Saldo ditahan. Lihat riwayat transaksi.'); }} />
    </View>
  );
}
