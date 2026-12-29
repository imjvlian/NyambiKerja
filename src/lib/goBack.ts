import { router } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';
import { homeFor } from '@/utils/screenState';

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace(homeFor(useAppStore.getState().user?.role));
}
