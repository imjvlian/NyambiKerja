import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { useAccentColor } from '@/hooks/useAccentColor';
import { paymentStatus, type PaymentState, type PendingPayment } from '@/lib/midtrans';
import { refreshWallet } from '@/store/useAppStore';
import { formatRupiah } from '@/utils/format';
import { allowSnapPage, snapSource } from '@/utils/snapNavigation';
import { Button } from './ui/Button';

export function SnapCheckout({ order, onClose }: { order: PendingPayment; onClose: () => void }) {
  const accent = useAccentColor();
  const source = useMemo(() => snapSource(order.url), [order.url]);
  const [state, setState] = useState<PaymentState>('pending');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [checking, setChecking] = useState(false);
  const lock = useRef(false);
  const check = useCallback(async (manual = false) => {
    if (lock.current || state !== 'pending') return;
    lock.current = true;
    if (manual) setChecking(true);
    try {
      const result = await paymentStatus(order.id);
      setState(result);
      if (result === 'paid') void refreshWallet();
      setMessage(manual && result === 'pending' ? 'Pembayaran belum terkonfirmasi.' : '');
    } catch {
      setMessage('Status belum tersedia. Coba periksa lagi.');
    } finally {
      setChecking(false);
      lock.current = false;
    }
  }, [order.id, state]);

  useEffect(() => {
    if (state !== 'pending') return;
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') void check();
    }, 10000);
    const listener = AppState.addEventListener('change', next => {
      if (next === 'active') void check();
    });
    return () => { clearInterval(timer); listener.remove(); };
  }, [check, state]);

  const stop = () => { setBlocked(true); void check(); };
  const done = state !== 'pending';
  return (
    <Modal visible animationType="slide" onShow={() => void check()} onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
        <View className="flex-row items-center gap-3 px-4 py-2">
          <Pressable accessibilityRole="button" accessibilityLabel="Tutup pembayaran" onPress={onClose}
            className="h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
            <Ionicons name="close" size={23} color={accent} />
          </Pressable>
          <View className="flex-1">
            <Text className="text-base font-black text-slate-900 dark:text-white">Isi saldo</Text>
            <Text className="text-xs font-semibold text-slate-600 dark:text-slate-300">Midtrans Sandbox</Text>
          </View>
          <Text className="font-bold text-slate-900 dark:text-white">{formatRupiah(order.amount)}</Text>
        </View>
        {blocked || done ? (
          <View className="flex-1 items-center justify-center gap-4 px-6">
            <Ionicons name={state === 'paid' ? 'checkmark-circle' : 'information-circle-outline'} size={52} color={accent} />
            <Text className="text-center text-xl font-bold text-slate-900 dark:text-white">
              {state === 'paid' ? 'Pembayaran berhasil' : state === 'failed' ? 'Pembayaran tidak berhasil' : 'Halaman tidak tersedia'}
            </Text>
            <Text className="text-center text-slate-600 dark:text-slate-300">
              {state === 'paid' ? 'Saldo simulasi bertambah ' + formatRupiah(order.amount) + '.'
                : done ? 'Buat pesanan baru untuk mencoba lagi.' : 'Periksa status atau muat ulang untuk memilih metode lain.'}
            </Text>
            {!done && <Button variant="outline" title="Muat ulang" onPress={() => {
              setLoading(true); setBlocked(false); setAttempt(value => value + 1);
            }} />}
          </View>
        ) : (
          <View className="flex-1 bg-white">
            {/* Handle every scheme here so WebView never forwards unmatched links to OS Linking. */}
            <WebView key={attempt} source={source} originWhitelist={['*']}
              onShouldStartLoadWithRequest={request => {
                if (allowSnapPage(request.url)) return true;
                if (request.isTopFrame !== false) stop();
                return false;
              }}
              onOpenWindow={stop} onError={stop} onLoadEnd={() => setLoading(false)}
              sharedCookiesEnabled={false} mixedContentMode="never" allowFileAccess={false}
              javaScriptCanOpenWindowsAutomatically={false} />
            {loading && <View className="absolute inset-0 items-center justify-center bg-white">
              <ActivityIndicator color="#3F6212" size="large" />
              <Text className="mt-3 text-slate-600">Memuat metode pembayaran…</Text>
            </View>}
          </View>
        )}
        <View className="px-4 py-1">
          {done ? <Button title="Kembali ke dompet" onPress={onClose} /> : (
            <View className="flex-row items-center gap-2">
              <Text accessibilityLiveRegion="polite" className="flex-1 text-xs text-slate-600 dark:text-slate-300">
                {message || 'Status diperbarui otomatis.'}
              </Text>
              <Pressable accessibilityLabel="Periksa status pembayaran" accessibilityRole="button"
                disabled={checking} onPress={() => void check(true)}
                className="min-h-11 min-w-11 items-center justify-center rounded-full active:opacity-60">
                {checking ? <ActivityIndicator color={accent} /> : <Ionicons name="refresh" size={21} color={accent} />}
              </Pressable>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}
