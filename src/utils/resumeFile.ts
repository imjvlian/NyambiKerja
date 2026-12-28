import { File, FileMode, Paths } from 'expo-file-system';
import type { Resume } from '@/types';
import { resumeError } from './resume';

export function resumeFile(resume: Resume) {
  return new File(Paths.document, 'cv-' + resume.savedAt + '.pdf');
}

export function removeResume(resume?: Resume) {
  if (!resume) return;
  const file = resumeFile(resume);
  if (file.exists) file.delete();
}

export async function importResume(uri: string, name: string, keepSource = false) {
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
    const target = resumeFile(resume);
    if (target.exists) return { error: 'Coba pilih file lagi.' } as const;
    try {
      await source.copy(target);
      if (target.size !== size) throw new Error('Incomplete copy');
      return { resume } as const;
    } catch (error) {
      removeResume(resume);
      throw error;
    }
  } finally {
    // Only discard the document picker's cache copy, never the original.
    if (!keepSource && source.uri.startsWith(Paths.cache.uri.replace(/\/?$/, '/'))) {
      try { source.delete(); } catch { /* The OS also clears its cache. */ }
    }
  }
}
