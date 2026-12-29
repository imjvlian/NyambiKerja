import { resumeError } from './resume.ts';

type PreviewFile = {
  create(options: { overwrite: boolean }): void;
  write(bytes: Uint8Array): Promise<void>;
  preview(options: { title: string }): Promise<void>;
  delete(): void;
  exists: boolean;
};

// A scope owns only the cache files it successfully creates, never a picked file.
export function temporaryPdf(createFile: () => PreviewFile, onReturn: (release: () => void) => () => void) {
  let active = true;
  let busy = false;
  let release: (() => void) | undefined;

  return {
    dispose() {
      active = false;
      release?.();
    },
    async open(title: string, load: () => Promise<Uint8Array>, checkAccount: () => Promise<unknown>) {
      if (!active || busy) return;
      busy = true;
      try {
        release?.();
        const bytes = await load();
        if (!active) return;
        if (resumeError('preview.pdf', bytes.length, bytes.subarray(0, 5))) throw Error('Invalid PDF');
        const file = createFile();
        file.create({ overwrite: false });
        let keep = false;
        let unsubscribe: (() => void) | undefined;
        function remove() {
          unsubscribe?.();
          unsubscribe = undefined;
          try {
            if (file.exists) file.delete();
          } catch {
            console.warn('Salinan PDF sementara belum dapat dibersihkan.');
          }
          if (release === remove) release = undefined;
        }
        try {
          await file.write(bytes);
          if (!active) return;
          await checkAccount();
          if (!active) return;
          release = remove;
          unsubscribe = onReturn(remove);
          // Expo resolves at handoff, before the reader finishes using the PDF.
          await file.preview({ title });
          keep = true;
        } finally {
          if (!keep) remove();
        }
      } finally {
        busy = false;
      }
    },
  };
}
