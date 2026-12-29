import type { PortfolioItem } from '../types/index';

export type FreelancerPlan = { id: string; name: string; days: number; price: number };
export const minimumProfile = 80;

export function boostRequirements(percent: number, portfolios: Pick<PortfolioItem, 'title' | 'url'>[]) {
  const profileReady = percent >= minimumProfile;
  const portfolioReady = portfolios.some(item => !!item.title.trim() && !!item.url.trim());
  return { profileReady, portfolioReady, eligible: profileReady && portfolioReady };
}

export function boostQuote(plan: FreelancerPlan, balance: number | undefined) {
  const difference = balance === undefined ? undefined : balance - plan.price;
  return {
    daily: Math.round(plan.price / plan.days),
    shortfall: difference === undefined ? undefined : Math.max(0, -difference),
    remaining: difference !== undefined && difference >= 0 ? difference : undefined,
  };
}

export function boostPurchaseError(reason?: string) {
  switch (reason) {
    case 'Plan changed': return 'Harga atau durasi paket berubah. Periksa lagi sebelum membeli.';
    case 'Boost active': return 'Kamu masih memiliki boost aktif.';
    case 'Insufficient balance': return 'Saldo tidak cukup untuk paket ini.';
    case 'Incomplete profile': return 'Lengkapi profil hingga minimal 80%.';
    case 'Portfolio required': return 'Tambahkan karya dengan tautan atau berkas yang sudah tersimpan.';
    case 'Verification required': return 'Verifikasi email akun terlebih dahulu.';
    default: return 'Pembayaran belum terkonfirmasi. Periksa status sebelum mencoba kembali.';
  }
}
