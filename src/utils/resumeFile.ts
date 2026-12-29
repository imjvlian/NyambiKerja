import { localKey } from '@/utils/environment';
import { File, FileMode, Paths } from 'expo-file-system';
import type { Resume } from '@/types';
import { resumeError } from './resume';

export function resumeFile(resume: Resume, owner?: string) {
  return new File(Paths.document, localKey('cv-' + (owner ? owner + '-' : '') + resume.savedAt + '.pdf'));
}

export function removeResume(resume?: Resume, owner?: string) {
  if (!resume) return;
  const file = resumeFile(resume, owner);
  if (file.exists) file.delete();
}

export async function importResume(uri: string, name: string, keepSource = false, owner?: string) {
  const source = new File(uri);
  try {
    const size = source.size;
    const handle = source.open(FileMode.ReadOnly);
    let header: Uint8Array;
    try {
      header = handle.readBytesSync(5);
    } finally {
      handle.close();
    }
    const error = resumeError(name, size, header);
    if (error) return { error } as const;
    const resume = { name, size, savedAt: Date.now() };
    const target = resumeFile(resume, owner);
    if (target.exists) return { error: 'Coba pilih file lagi.' } as const;
    try {
      await source.copy(target);
      if (target.size !== size) throw new Error('Incomplete copy');
      return { resume } as const;
    } catch (error) {
      removeResume(resume, owner);
      throw error;
    }
  } finally {
    // Only discard the document picker's cache copy, never the original.
    if (!keepSource && source.uri.startsWith(Paths.cache.uri.replace(/\/?$/, '/'))) {
      try { source.delete(); } catch { /* The OS also clears its cache. */ }
    }
  }
}
