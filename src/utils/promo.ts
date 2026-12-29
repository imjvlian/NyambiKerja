export const pointsPerAd = 10;
export const dailyLimit = 5;
export const creditCost = 10;
export const boostCost = 50;

export type Promo = { day: string; views: number; points: number; credits: number };
export type PromoAction = 'earn' | 'redeem' | 'export' | 'boost';

// Beta clock uses WIB even while travelling. Never mix these credits with wallet entries.
export function promoState(raw: string | null, now = Date.now()): Promo {
  const day = new Date(now + 7 * 3600000).toISOString().slice(0, 10);
  if (!raw) return { day, views: 0, points: 0, credits: 0 };
  const saved: Promo = JSON.parse(raw);
  if (typeof saved.day !== 'string' || saved.views > dailyLimit ||
      ![saved.views, saved.points, saved.credits].every(n => Number.isSafeInteger(n) && n >= 0)) {
    throw Error('Invalid beta promotion');
  }
  return { day, views: day === saved.day ? saved.views : 0, points: saved.points, credits: saved.credits };
}

export function applyPromo(state: Promo, action: PromoAction): Promo {
  switch (action) {
    case 'boost':
      if (state.points < boostCost) return state;
      return { ...state, points: state.points - boostCost };
    case 'earn':
      if (state.views >= dailyLimit) return state;
      return { ...state, points: state.points + pointsPerAd, views: state.views + 1 };
    case 'redeem':
      if (state.points < creditCost) return state;
      return { ...state, points: state.points - creditCost, credits: state.credits + 1 };
    case 'export':
      if (!state.credits) return state;
      return { ...state, credits: state.credits - 1 };
  }
}
