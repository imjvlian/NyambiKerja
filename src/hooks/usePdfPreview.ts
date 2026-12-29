import { useCallback, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { File, Paths } from 'expo-file-system';
import { fetch } from 'expo/fetch';
import { clientFor } from '@/lib/media';
import { localKey } from '@/utils/environment';
import { temporaryPdf } from '@/utils/temporaryPdf';

let sequence = 0;

function onReaderReturn(release: () => void) {
  // iOS Quick Look stays in the app. Release on blur or the next preview there.
  if (Platform.OS !== 'android') return () => {};
  let left = false;
  const listener = AppState.addEventListener('change', state => {
    if (state === 'background') left = true;
    if (left && state === 'active') release();
  });
  return () => listener.remove();
}

export function usePdfPreview(owner?: string) {
  const preview = useRef<ReturnType<typeof temporaryPdf> | null>(null);
  useFocusEffect(useCallback(() => {
    if (!owner) return;
    const scope = temporaryPdf(() => new File(Paths.cache,
      localKey('nyambi-preview-' + Date.now() + '-' + sequence++ + '.pdf')), onReaderReturn);
    preview.current = scope;
    return () => {
      preview.current = null;
      scope.dispose();
    };
  }, [owner]));

  return async (title: string, getUrl: (account: string) => Promise<string>) => {
    if (!owner || !preview.current) return;
    await preview.current.open(title, async () => {
      const response = await fetch(await getUrl(owner));
      if (!response.ok) throw Error('Download failed');
      return response.bytes();
    }, () => clientFor(owner));
  };
}
