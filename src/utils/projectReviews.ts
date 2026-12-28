import type { Freelancer } from '../types/index';
import type { Project, Side } from './projects';

export const REVIEW_LIMIT = 500;

export function reviewError(stars: number, comment: string) {
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return 'Pilih 1 sampai 5 bintang.';
  if (comment.length > REVIEW_LIMIT) return 'Persingkat ulasan hingga 500 karakter.';
  if (/\S+@\S+/.test(comment)) return 'Hapus alamat email dari ulasan.';
  return '';
}

export function addProjectReview(project: Project, side: Side, stars: number, comment: string, now: number): Project {
  if (project.status !== 'completed' || project.reviews?.[side] || reviewError(stars, comment)) return project;
  return {
    ...project,
    reviews: { ...project.reviews, [side]: { stars, comment: comment.trim(), createdAt: now } },
  };
}

export function freelancerReviews(id: string, projects: Project[]) {
  return projects.flatMap(project => {
    const review = project.reviews?.employer;
    if (project.freelancerId !== id || project.status !== 'completed' || !review) return [];
    return [{ id: project.id, stars: review.stars, comment: review.comment, createdAt: review.createdAt }];
  }).sort((a, b) => b.createdAt - a.createdAt);
}

export function withReviews(person: Freelancer, projects: Project[]): Freelancer {
  const reviews = freelancerReviews(person.id, projects);
  if (!reviews.length) return person;
  const total = reviews.reduce((sum, review) => sum + review.stars, person.ratingAvg * person.ratingCount);
  const ratingCount = person.ratingCount + reviews.length;
  // Cocokkan angka yang dipakai filter dengan rating satu desimal pada kartu.
  return { ...person, ratingCount, ratingAvg: Number((total / ratingCount).toFixed(1)) };
}
