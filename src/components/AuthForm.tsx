import { AppBrand } from './AppBrand';
import { TermsConsent } from './TermsConsent';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { createAuthClient, getSupabase } from '@/lib/supabase';
import { enterAccount } from '@/lib/accountSession';
import { authMessage, newPasswordError, otpDigits, registerAccount, validateAuth, verifyCode, type AuthPage, type PublicRole } from '@/utils/auth';

const roles = [['job_seeker', 'Pencari kerja'], ['employer', 'Pemberi kerja']] as const;
const copy = {
  login: ['Masuk', ''],
  register: ['Buat akun', ''],
  forgot: ['Lupa kata sandi?', 'Kode akan dikirim ke email terdaftar.'],
};

export function AuthForm({ page }: { page: AuthPage }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<PublicRole>('job_seeker');
  const [code, setCode] = useState('');
  const [stage, setStage] = useState<'form' | 'code' | 'verified' | 'done'>('form');
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [waiting, setWaiting] = useState(0);
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  const locked = useRef(false);
  const recovery = useRef<ReturnType<typeof createAuthClient> | null>(null);
  const verified = stage === 'verified';
  const isCode = stage === 'code' || verified;
  const reset = page === 'forgot';
  const register = page === 'register';
  const address = email.trim();

  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const client = recovery.current;
      recovery.current = null;
      if (client) void client.auth.signOut({ scope: 'local' }).catch(() => undefined);
    };
  }, []);

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setWaiting(value => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [waiting]);

  function requestCode() {
    setCode('');
    setPassword('');
    setConfirmation('');
    setWaiting(60);
    setUnconfirmed(false);
    setStage('code');
  }

  async function submit(resend = false) {
    if (!reset && !accepted) return;
    if (locked.current) return;
    Keyboard.dismiss();
    // A signup OTP can also be requested from login. Its form no longer has a password field.
    const validationPage = resend ? 'forgot' : isCode && !reset ? 'register' : page;
    const problem = verified ? newPasswordError(password, confirmation)
      : validateAuth(validationPage, address, password, name,
        isCode && !resend ? code : undefined, { phone, confirmation });
    if (problem) return setError(problem);
    locked.current = true;
    setBusy(true);
    setError('');
    try {
      const client = getSupabase();
      if (reset && (!isCode || resend)) {
        const { error } = await client.auth.resetPasswordForEmail(address);
        if (error) throw error;
        requestCode();
      } else if (resend) {
        const { error } = await client.auth.resend({ type: 'signup', email: address });
        if (error) throw error;
        requestCode();
      } else if (reset) {
        // A recovery session must never unlock the main navigator.
        if (!recovery.current) {
          const isolated = createAuthClient();
          await verifyCode(isolated, address, code, 'recovery');
          if (!mounted.current) {
            void isolated.auth.signOut({ scope: 'local' }).catch(() => undefined);
            return;
          }
          recovery.current = isolated;
          setCode('');
          setStage('verified');
        }
        const completed = recovery.current;
        const { error } = await completed.auth.updateUser({ password });
        if (!mounted.current) return;
        if (error) throw error;
        recovery.current = null;
        void completed.auth.signOut({ scope: 'local' }).catch(() => undefined);
        setPassword('');
        setConfirmation('');
        setCode('');
        setStage('done');
      } else if (isCode) {
        const session = await verifyCode(client, address, code, 'signup');
        setCode('');
        setStage('form');
        await enterAccount(session);
      } else if (register) {
        const session = await registerAccount(client, address, password, name, role, phone);
        if (session) await enterAccount(session);
        else requestCode();
      } else {
        const { data, error } = await client.auth.signInWithPassword({ email: address, password });
        if (error) throw error;
        await enterAccount(data.session);
      }
    } catch (cause) {
      if (reset && recovery.current && (cause as { status?: number })?.status === 401) {
        leaveCode();
        setError('Sesi pemulihan berakhir. Minta kode baru.');
        return;
      }
      setUnconfirmed((cause as { code?: string })?.code === 'email_not_confirmed');
      setError(authMessage(cause));
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  function leaveCode() {
    Keyboard.dismiss();
    if (recovery.current) void recovery.current.auth.signOut({ scope: 'local' }).catch(() => undefined);
    recovery.current = null;
    setStage('form');
    setCode('');
    setPassword('');
    setConfirmation('');
    setError('');
  }

  const login = () => router.replace('/(auth)/login');
  const action = isCode ? (reset ? 'Simpan kata sandi' : 'Verifikasi dan masuk')
    : register ? 'Daftar' : reset ? 'Kirim kode' : 'Masuk';
  const [title, subtitle] = stage === 'done'
    ? ['Kata sandi diperbarui', 'Masuk dengan kata sandi baru.']
    : verified ? ['Kata sandi baru', 'Email terverifikasi']
    : isCode ? [reset ? 'Kata sandi baru' : 'Verifikasi email', 'Masukkan kode 6 digit yang dikirim ke ' + address + '.']
      : copy[page];

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView key={stage} contentContainerClassName="grow justify-center gap-5 px-5 py-8"
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <View className="gap-3">
          <AppBrand />
          <Text accessibilityRole="header" className="text-3xl font-black text-slate-950 dark:text-white">{title}</Text>
          {!!subtitle && <Text className="text-base text-slate-600 dark:text-slate-300">{subtitle}</Text>}
        </View>
        {stage === 'done' ? <Button title="Masuk" onPress={login} /> : (
          <>
            <Card className="gap-4">
              <View pointerEvents={busy ? 'none' : 'auto'} aria-hidden={busy} className="gap-4">
                {register && !isCode && (
                  <>
                    <View accessibilityRole="radiogroup" accessibilityLabel="Jenis akun" className="flex-row gap-2">
                      {roles.map(([value, label]) => (
                        <Pressable key={value} accessibilityRole="radio" disabled={busy} accessibilityState={{ checked: role === value }}
                          onPress={() => setRole(value)} className={`min-h-12 flex-1 items-center justify-center rounded-2xl px-2 ${role === value ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}>
                          <Text className={`text-center font-bold ${role === value ? 'text-slate-950' : 'text-slate-700 dark:text-white'}`}>{label}</Text>
                        </Pressable>
                      ))}
                    </View>
                    <Input label={role === 'employer' ? 'Nama perusahaan' : 'Nama lengkap'} value={name}
                      onChangeText={value => { setName(value); setError(''); }} maxLength={100} />
                    <Input label="Nomor HP" placeholder="8–15 digit" value={phone} autoComplete="tel"
                      onChangeText={value => { setPhone(value); setError(''); }} keyboardType="phone-pad" maxLength={24} />
                  </>
                )}
                {verified ? null : isCode ? (
                  <Input label="Kode verifikasi" placeholder="6 digit" keyboardType="number-pad" value={code}
                    autoComplete="one-time-code" maxLength={otpDigits}
                    onChangeText={value => { setCode(value.replace(/\D/g, '')); setError(''); }} />
                ) : (
                  <Input label="Email" placeholder="nama@contoh.id" keyboardType="email-address" autoComplete="email"
                    value={email} onChangeText={value => { setEmail(value); setUnconfirmed(false); setError(''); }} />
                )}
                {(isCode ? reset : !reset) && (
                  <Input label={reset ? 'Kata sandi baru' : 'Kata sandi'} secureTextEntry value={password}
                    placeholder={page === 'login' ? 'Kata sandi Anda' : 'Minimal 8 karakter'}
                    onChangeText={value => { setPassword(value); setError(''); }}
                    autoComplete={page === 'login' ? 'current-password' : 'new-password'} />
                )}
                {((register && !isCode) || (reset && isCode)) && (
                  <Input label="Konfirmasi kata sandi" placeholder="Ulangi kata sandi" secureTextEntry
                    autoComplete="new-password" value={confirmation}
                    onChangeText={value => { setConfirmation(value); setError(''); }} />
                )}
              </View>
              {!reset && !isCode && <TermsConsent accepted={accepted} disabled={busy} onChange={setAccepted} />}
              {!!error && <Text accessibilityRole="alert" accessibilityLiveRegion="assertive"
                className="rounded-xl bg-red-50 p-3 text-sm font-semibold leading-5 text-red-800 dark:bg-red-950 dark:text-red-200">{error}</Text>}
              <View accessibilityLiveRegion="polite" accessibilityState={{ busy }}>
                <Button title={busy ? 'Memproses…' : action} disabled={busy || (!reset && !accepted)} onPress={() => void submit()} />
              </View>
              {!verified && (isCode || unconfirmed) && (
                <Button variant="outline" title={waiting ? 'Kirim ulang dalam ' + waiting + ' dtk' : 'Kirim ulang kode'}
                  disabled={busy || waiting > 0} onPress={() => void submit(true)} />
              )}
              {page === 'login' && !isCode && <Button variant="outline" title="Lupa kata sandi?" disabled={busy} onPress={() => router.push('/(auth)/forgot')} />}
            </Card>
            <Pressable disabled={busy} accessibilityRole="button" onPress={isCode ? leaveCode : page === 'login' ? () => router.push('/(auth)/register') : login}
              className="min-h-12 items-center justify-center">
              <Text className="text-center font-bold text-lime-800 dark:text-primary">{isCode ? 'Ubah email' : page === 'login' ? 'Belum punya akun? Daftar' : 'Kembali ke halaman masuk'}</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
