import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightTheme, darkTheme, type Theme } from '../constants/colors';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  mode: ThemeMode;
  theme: Theme;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  applySystemTheme: (isDark: boolean) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'system',
      theme: lightTheme,
      isDark: false,

      setMode: (mode) => {
        set({ mode });
        if (mode === 'light') {
          set({ theme: lightTheme, isDark: false });
        } else if (mode === 'dark') {
          set({ theme: darkTheme, isDark: true });
        } else {
          set({ theme: lightTheme, isDark: false });
        }
      },

      toggleTheme: () => {
        const current = get().mode;
        const next = current === 'light' ? 'dark' : 'light';
        set({ mode: next });
        set({ theme: next === 'light' ? lightTheme : darkTheme, isDark: next === 'dark' });
      },

      applySystemTheme: (isDark) => {
        const mode = get().mode;
        if (mode === 'system') {
          set({ theme: isDark ? darkTheme : lightTheme, isDark });
        }
      },
    }),
    {
      name: 'nyambi-kerja-theme',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export const useTheme = (): Theme => {
  return useThemeStore((state) => state.theme);
};

export const useThemeMode = () => {
  return useThemeStore((state) => state.mode);
};

export const useIsDark = () => {
  return useThemeStore((state) => state.isDark);
};
