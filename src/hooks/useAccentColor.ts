import { useAppStore } from '@/store/useAppStore';

export function useAccentColor() {
  return useAppStore(s => s.theme === 'dark' ? '#D4FF00' : '#3F6212');
}
