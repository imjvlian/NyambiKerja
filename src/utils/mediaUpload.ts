import { imageLimit, imageType } from '../../supabase/functions/nyambi-images/image.ts';
import { resumeError, resumeLimit } from './resume.ts';

export class MediaError extends Error {}

export function imageUploadError(status?: number) {
  switch (status) {
    case 400: return new MediaError('Pilih gambar JPG, PNG, atau WebP maksimal 5 MB.');
    case 413: return new MediaError('Ukuran gambar maksimal 5 MB.');
    case 401: return new MediaError('Sesi berakhir. Masuk kembali.');
    case 403: return new MediaError('Akun ini belum dapat mengunggah gambar. Periksa verifikasi akun.');
    case 429: return new MediaError('Terlalu banyak unggahan. Coba lagi dalam satu menit.');
    default: return new MediaError(status
      ? 'Layanan unggah gagal memproses gambar. Coba lagi nanti.'
      : 'Gambar belum terunggah. Periksa koneksi dan coba lagi.');
  }
}

export function proofErrorMessage(error: unknown) {
  if (error instanceof MediaError) return error.message;
  const message = error && typeof error === 'object' && 'message' in error ? error.message : '';
  switch (message) {
    case 'Session changed': return 'Sesi berubah. Buka kembali tugas.';
    case 'Claim unavailable': return 'Tugas sudah diproses atau waktu pengerjaan habis. Periksa status terbaru.';
    case 'Invalid proof': return 'Gambar tidak dapat diverifikasi. Pilih ulang bukti.';
    default: return 'Periksa koneksi dan status terbaru sebelum mengirim ulang.';
  }
}

type UploadFile = { size: number; arrayBuffer(): Promise<ArrayBuffer> };

export async function readUpload(file: UploadFile, pdf?: { name: string; size: number }) {
  const size = file.size;
  if (!Number.isSafeInteger(size) || size <= 0) throw new MediaError('Berkas kosong atau tidak dapat dibaca.');
  if (size > (pdf ? resumeLimit : imageLimit)) throw new MediaError('Ukuran berkas maksimal 5 MB.');
  const body = await file.arrayBuffer().catch(() => {
    throw new MediaError('Berkas tidak dapat dibaca. Pilih ulang berkas.');
  });
  if (body.byteLength !== size || (pdf && size !== pdf.size)) {
    throw new MediaError('Berkas berubah. Pilih ulang berkas.');
  }
  const bytes = new Uint8Array(body);
  if (pdf) {
    const error = resumeError(pdf.name, size, bytes.subarray(0, 5));
    if (error) throw new MediaError(error);
  } else if (!imageType(bytes)) {
    throw new MediaError('Gunakan gambar JPG, PNG, atau WebP.');
  }
  return body;
}

export function validPortfolioLink(link: string) {
  if (!/^https:\/\/[^/\s\\?#][^\s\\]*$/i.test(link)) return false;
  try {
    const url = new URL(link);
    return !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function unusedPortfolioPdf(details: unknown, timestamp: number) {
  if (!details || typeof details !== 'object' || Array.isArray(details)) return false;
  if (!('portfolios' in details)) return true;
  return Array.isArray(details.portfolios) && details.portfolios.every(
    item => typeof item?.id === 'string' && item.id !== 'portfolio-' + timestamp,
  );
}
