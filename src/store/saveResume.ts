import type { AppUser } from '@/types';
import { importResume, removeResume } from '@/utils/resumeFile';
import { useAppStore } from './useAppStore';

export async function saveResume(user: AppUser, uri: string, name: string, keepSource = false) {
  const next = await importResume(uri, name, keepSource);
  if (!next.resume) return next.error;
  const state = useAppStore.getState();
  if (state.user !== user) {
    removeResume(next.resume);
    return 'Profil berubah. Silakan coba lagi.';
  }
  try {
    removeResume(user.resume);
  } catch (error) {
    removeResume(next.resume);
    throw error;
  }
  state.updateProfile({ resume: next.resume });
}
