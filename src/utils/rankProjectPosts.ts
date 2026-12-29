import type { ProjectPost } from './projectSync';
import type { Side } from './projects';

export function rankProjectPosts(
  posts: ProjectPost[], side: Side, query: string, boostedAuthors: string[], slot: number,
): ProjectPost[] {
  const term = query.trim().toLowerCase();
  const terms = side === 'employer' ? term.split(/\s+/) : [term];
  const boosted = new Set(side === 'employer' ? boostedAuthors : []);
  const results: ProjectPost[] = [];
  const seen = new Set<string>();
  const candidates = new Map<string, { index: number; direct: boolean }>();

  for (const post of posts) {
    if (!post.active || post.side === side || seen.has(post.id)) continue;
    const direct = post.title.toLowerCase().includes(term) || post.author_name.toLowerCase().includes(term);
    if (!direct) {
      const fields = [post.title, post.author_name, post.scope].map(value => value.toLowerCase());
      if (!terms.every(word => fields.some(field => field.includes(word)))) continue;
    }
    seen.add(post.id);
    const index = results.push(post) - 1;
    if (!boosted.has(post.author)) continue;

    // One turn per worker. Prefer their title/name match to a description-only match.
    const previous = candidates.get(post.author);
    if (!previous || (direct && !previous.direct)) candidates.set(post.author, { index, direct });
  }

  if (!candidates.size) return results;
  const authors = [...candidates.keys()].sort();
  const featured = candidates.get(authors[slot % authors.length]);
  if (featured && featured.index > 0) results.unshift(...results.splice(featured.index, 1));
  return results;
}
