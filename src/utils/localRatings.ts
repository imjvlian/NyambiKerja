import type { AppRating } from '../types/index';

export function ratingKey(kind: 'gig' | 'submission', id: string) {
  return kind + ':' + id;
}

export function saveRating(current: AppRating[], rating: AppRating) {
  if (!Number.isInteger(rating.stars) || rating.stars < 1 || rating.stars > 5) return current;
  return [...current.filter(r => r.targetKind !== rating.targetKind || r.targetKey !== rating.targetKey), rating];
}
