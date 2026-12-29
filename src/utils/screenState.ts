import type { UserRole } from '../types/index';

export function homeFor(role?: UserRole) {
  switch (role) {
    case 'job_seeker': return '/(jobseeker)';
    case 'employer': return '/(employer)';
    case 'admin': return '/(admin)';
    default: return '/';
  }
}

export function listState(sync: 'loading' | 'ready' | 'failed' | undefined, empty: boolean) {
  if (sync === 'failed') return 'failed';
  if (sync === 'loading') return 'loading';
  return empty ? 'empty' : 'ready';
}
