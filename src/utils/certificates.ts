import type { Certificate } from '../types/index';

// Accept six digits on numeric keyboards and display the month as MM/YYYY.
export function formatMonth(input: string) {
  const digits = input.replace(/\D/g, '').slice(0, 6);
  return digits.length > 2 ? digits.slice(0, 2) + '/' + digits.slice(2) : digits;
}

function monthKey(value: string) {
  if (!/^(0[1-9]|1[0-2])\/(19|[2-9]\d)\d{2}$/.test(value)) return 0;
  return Number(value.slice(3)) * 100 + Number(value.slice(0, 2));
}

function currentMonth(date: Date) {
  return date.getFullYear() * 100 + date.getMonth() + 1;
}

export function expired(value: string, today = new Date()) {
  return !!value && monthKey(value) < currentMonth(today);
}

export function validCredentialUrl(value: string) {
  try {
    const url = new URL(value);
    return /^https:\/\//i.test(value) && !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function certificateError(item: Certificate, today = new Date()) {
  if (!item.name.trim() || !item.issuer.trim()) return 'Isi nama sertifikat atau lisensi dan lembaga penerbit.';
  const start = monthKey(item.issued);
  if (!start || start > currentMonth(today)) return 'Isi bulan terbit yang valid hingga bulan ini (MM/YYYY).';
  if (item.expires && monthKey(item.expires) < start) {
    return 'Isi akhir masa berlaku dalam format MM/YYYY, minimal sama dengan bulan terbit.';
  }
  if (item.url && !validCredentialUrl(item.url)) return 'Gunakan tautan HTTPS yang valid untuk kredensial.';
}

export function saveCertificate(list: Certificate[], item: Certificate) {
  return [item, ...list.filter(x => x.id !== item.id)]
    .sort((a, b) => monthKey(b.issued) - monthKey(a.issued));
}
