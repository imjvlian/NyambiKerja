import { deletePdf, patchProfile, uploadPdf } from '@/lib/media';
import type { AppUser } from '@/types';
import { importResume, removeResume, resumeFile } from '@/utils/resumeFile';
import { useAppStore } from './useAppStore';

export async function saveResume(user: AppUser, uri: string, name: string, keepSource = false) {
  const next = await importResume(uri, name, keepSource, user.authId);
  if (!next.resume) return next.error;
  const state = useAppStore.getState();
  if (state.user !== user) {
    removeResume(next.resume, user.authId);
    return 'Profil berubah. Silakan coba lagi.';
  }
  const owner = user.authId;
  if (owner) {
    try {
      await uploadPdf(owner, 'cv', resumeFile(next.resume, owner), next.resume);
      await patchProfile(owner, { resume: next.resume });
    } catch {
      removeResume(next.resume, user.authId);
      return 'CV belum tersimpan di server. Periksa koneksi dan coba lagi.';
    }
  }
  if (useAppStore.getState().user?.authId !== owner) {
    removeResume(next.resume, user.authId);
    return 'Sesi berubah. Silakan buka profil kembali.';
  }
  state.updateProfile({ resume: next.resume });
  if (owner && user.resume) await deletePdf(owner, 'cv', user.resume.savedAt).catch(() => undefined);
  try { removeResume(user.resume, owner); } catch { return 'CV tersimpan, tetapi salinan lama belum dibersihkan.'; }
}
