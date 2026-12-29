import type { AppRating, AppUser } from '../types/index';
import type { Thread } from './chats';
import type { Submission } from './recruitment';
import type { Catalog } from './catalog';

export type Draft = Pick<Thread, 'id' | 'draft' | 'operation'>;
export type Reminder = { id: string; reminderId: string; eventCount?: number };
export interface DeviceCache {
  theme: 'light' | 'dark';
  location?: string;
  savedJobIds?: string[];
  ratings?: AppRating[];
  letterDrafts?: AppUser['letterDrafts'];
  jobDraft?: Catalog['drafts'][string];
  pendingDrafts?: Draft[];
  pendingReminders?: Reminder[];
}

type Source = Pick<DeviceCache, 'theme' | 'location' | 'savedJobIds' | 'ratings' | 'pendingDrafts' | 'pendingReminders'> & {
  user: AppUser | null;
  catalog: Catalog;
  inboxes: Record<string, Thread[]>;
  submissions: Submission[];
};

// Only local work and preferences belong on disk. Server records are loaded after sign-in.
export function deviceCache(state: Source, user = state.user): DeviceCache {
  const { theme, location, savedJobIds, ratings } = state;
  if (!user?.authId || user.role === 'admin' ||
      (state.user && (state.user.authId !== user.authId || state.user.role !== user.role))) return { theme };
  const owner = user.role + '/' + user.authId;
  return {
    theme, location, savedJobIds, ratings,
    letterDrafts: state.user?.letterDrafts,
    jobDraft: state.catalog.drafts[owner],
    pendingDrafts: state.pendingDrafts ?? (state.inboxes[owner] ?? [])
      .filter(t => t.draft || t.operation)
      .map(({ id, draft, operation }) => ({ id, draft, operation })),
    pendingReminders: state.pendingReminders ?? state.submissions.flatMap(item =>
      item.owner === user.authId && item.reminderId
        ? [{ id: item.id, reminderId: item.reminderId, eventCount: item.events?.length }] : []),
  };
}

export function guestTheme(cache: unknown) {
  return (cache as DeviceCache | null)?.theme === 'dark' ? 'dark' : 'light';
}
