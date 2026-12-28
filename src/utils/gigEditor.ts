import type { Gig, GigPlatform } from '../types/index';
import { parseWalletAmount } from './walletInput.ts';

export const platforms: Record<GigPlatform, string> = {
  instagram: 'Instagram', google_maps: 'Google Maps', tiktok: 'TikTok', youtube: 'YouTube', other: 'Lainnya',
};

export interface GigDraft {
  title: string;
  description: string;
  platform: GigPlatform;
  steps: string;
  proofRequired: string;
  reward: string;
  quota: string;
  timeLimitMinutes: string;
}

export const emptyGigDraft: GigDraft = {
  title: '', description: '', platform: 'other', steps: '', proofRequired: '',
  reward: '', quota: '', timeLimitMinutes: '60',
};

function count(text: string) {
  return /^[1-9]\d*$/.test(text.trim()) ? Number(text.trim()) : 0;
}

export function gigFromDraft(input: GigDraft, companyName: string): Gig {
  const quota = count(input.quota);
  return {
    id: '', employerName: companyName.trim(), title: input.title.trim(), description: input.description.trim(),
    platform: input.platform, steps: input.steps.split(/\r?\n/).map(line => line.trim()).filter(Boolean),
    proofRequired: input.proofRequired.trim(), reward: parseWalletAmount(input.reward),
    quota, remainingQuota: quota, timeLimitMinutes: count(input.timeLimitMinutes),
  };
}

export function gigBudget(reward: number, quota: number) {
  if (![reward, quota, reward * quota].every(value => Number.isSafeInteger(value) && value > 0)) return 0;
  return reward * quota;
}

export function gigError(gig: Gig, balance: number) {
  if (!gig.employerName?.trim()) return 'Lengkapi nama perusahaan di Profil.';
  if (!gig.title.trim()) return 'Isi judul tugas.';
  if (!gig.description.trim()) return 'Jelaskan tujuan tugas.';
  if (!Object.hasOwn(platforms, gig.platform)) return 'Pilih platform tugas.';
  if (!gig.steps.length || gig.steps.some(step => !step.trim())) return 'Tuliskan minimal satu langkah pengerjaan.';
  if (new Set(gig.steps).size !== gig.steps.length) return 'Periksa langkah yang sama agar tidak berulang.';
  if (!gig.proofRequired.trim()) return 'Sebutkan gambar yang harus dilampirkan pekerja.';
  const minutes = gig.timeLimitMinutes ?? 0;
  if (!Number.isSafeInteger(minutes) || minutes <= 0 || !Number.isSafeInteger(minutes * 60000)) {
    return 'Isi durasi dalam menit dengan angka bulat positif yang valid.';
  }
  if (!Number.isSafeInteger(gig.reward) || gig.reward <= 0) return 'Isi imbalan dalam rupiah utuh.';
  if (!Number.isSafeInteger(gig.quota) || gig.quota <= 0) return 'Isi kuota dengan angka bulat positif.';
  if (!Number.isSafeInteger(gig.remainingQuota) || gig.remainingQuota < 0 || gig.remainingQuota > gig.quota) {
    return 'Periksa sisa kuota tugas.';
  }
  const budget = gigBudget(gig.reward, gig.quota);
  if (!budget) return 'Anggaran terlalu besar. Kurangi imbalan atau kuota.';
  if (!Number.isSafeInteger(balance) || budget > balance) return 'Saldo belum cukup. Kurangi anggaran atau isi saldo.';
  return '';
}
