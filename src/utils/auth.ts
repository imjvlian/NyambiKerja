import type { ProfilePatch } from './profileData';
import type { SupabaseClient, Session } from '@supabase/supabase-js';
import type { AppUser } from '../types/index';

export type PublicRole = 'job_seeker' | 'employer';
export type AuthPage = 'login' | 'register' | 'forgot';
export const otpDigits = 6;
function validPhone(phone: string) {
  return /^\+?\d{8,15}$/.test(phone.replace(/[\s()-]/g, ''));
}

export function newPasswordError(password: string, confirmation: string, current?: string) {
  if (current === '') return 'Masukkan kata sandi saat ini.';
  if (password.length < 8) return 'Gunakan minimal 8 karakter untuk kata sandi.';
  if (current === password) return 'Gunakan kata sandi yang berbeda dari sebelumnya.';
  if (!confirmation) return 'Ulangi kata sandi baru.';
  return password === confirmation ? '' : 'Kata sandi dan konfirmasi tidak sama.';
}

export async function changePassword(client: SupabaseClient, owner: string, current: string, password: string, confirmation: string) {
  const problem = newPasswordError(password, confirmation, current);
  if (problem) return problem;
  const { data: { session }, error } = await client.auth.getSession();
  if (error || !owner || session?.user.id !== owner) return 'Sesi berubah. Masuk kembali.';
  const result = await client.auth.updateUser({ current_password: current, password });
  if (result.error?.code === 'invalid_credentials') return 'Kata sandi saat ini salah.';
  if (result.error) return authMessage(result.error);
  return result.data.user?.id === owner ? '' : 'Perubahan belum terkonfirmasi.';
}

export function validateAuth(page: AuthPage, email: string, password: string, name: string, code?: string,
  registration?: { phone: string; confirmation: string }) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Periksa alamat email.';
  if (code !== undefined && !/^\d{6}$/.test(code)) return 'Masukkan 6 digit kode dari email.';
  if (page === 'register' && !code && (!name.trim() || name.trim().length > 100)) return 'Isi nama dengan 1–100 karakter.';
  if (page === 'login' && !password) return 'Masukkan kata sandi.';
  if (page === 'forgot' && code) return newPasswordError(password, registration?.confirmation ?? '');
  if (page === 'register' && code === undefined) {
    const { phone = '', confirmation = '' } = registration ?? {};
    if (!phone.trim()) return 'Masukkan nomor HP.';
    if (!validPhone(phone)) return 'Gunakan nomor HP dengan 8–15 digit.';
    return newPasswordError(password, confirmation);
  }
  return '';
}

export function authMessage(error: unknown) {
  const code = (error as { code?: string } | null)?.code;
  switch (code) {
    case 'invalid_credentials': return 'Email atau kata sandi tidak cocok.';
    case 'email_not_confirmed': return 'Email belum terverifikasi. Minta kode konfirmasi.';
    case 'otp_expired':
    case 'otp_disabled': return 'Kode salah atau kedaluwarsa. Periksa email atau minta kode baru.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit': return 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.';
    case 'weak_password': return 'Pilih kata sandi yang lebih kuat.';
    case 'reauthentication_needed':
    case 'reauthentication_not_valid':
    case 'session_not_found':
    case 'session_expired': return 'Masuk kembali untuk melanjutkan.';
    case 'same_password': return 'Gunakan kata sandi yang berbeda dari sebelumnya.';
    case 'email_address_invalid':
    case 'validation_failed': return 'Periksa kembali email dan data yang dimasukkan.';
    case 'profile_missing': return 'Profil gagal dimuat. Masuk kembali.';
    case 'user_already_exists': return 'Periksa email Anda atau coba masuk.';
    default: return 'Permintaan belum berhasil. Periksa koneksi dan coba lagi.';
  }
}

export async function registerAccount(client: SupabaseClient, email: string, password: string, name: string, role: PublicRole, phone: string) {
  if (!validPhone(phone)) throw new Error('Nomor HP tidak valid.');
  const { data, error } = await client.auth.signUp({
    email: email.trim(), password,
    options: { data: { display_name: name.trim(), role, phone: phone.trim() } },
  });
  if (error) throw error;
  return data.session;
}

export async function verifyCode(client: SupabaseClient, email: string, token: string, type: 'signup' | 'recovery') {
  if (!/^\d{6}$/.test(token)) throw new Error('Invalid OTP');
  const { data, error } = await client.auth.verifyOtp({ email: email.trim(), token, type });
  if (error || !data.session) throw error ?? new Error('Missing session');
  return data.session;
}

export async function verifiedProfile(client: SupabaseClient, session: Session): Promise<AppUser & { details: ProfilePatch }> {
  const { data: { user }, error } = await client.auth.getUser(session.access_token);
  if (error || !user?.email || !user.email_confirmed_at || session.user.id !== user.id) {
    throw error ?? new Error('Invalid user');
  }
  const { data, error: problem } = await client.from('profiles')
    .select('id, display_name, role, details').eq('id', user.id).single();
  if (problem) throw problem;
  if (data?.id !== user.id || !['job_seeker', 'employer', 'admin'].includes(data.role) || !data.display_name?.trim()) {
    throw Object.assign(new Error('Profile unavailable'), { code: 'profile_missing' });
  }
  return {
    details: data.details ?? {}, authId: user.id, email: user.email, name: data.display_name, role: data.role,
    phone: typeof user.user_metadata?.phone === 'string' ? user.user_metadata.phone : undefined,
  };
}
