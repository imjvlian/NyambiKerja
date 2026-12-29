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
