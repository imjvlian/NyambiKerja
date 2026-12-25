export const LIME = '#D4FF00';
export const LIME_DARK = '#A3E635';
export const LIME_MUTED = '#E6FF8A';

export const lightTheme = {
  background: '#FFFFFF',
  surface: '#F8FAFC',
  card: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  accent: LIME,
  accentDark: LIME_DARK,
  accentMuted: LIME_MUTED,
  border: '#E2E8F0',
  error: '#EF4444',
  success: '#22C55E',
  warning: '#F59E0B',
  shadow: '#0000000A',
} as const;

export const darkTheme = {
  background: '#0F172A',
  surface: '#1E293B',
  card: '#334155',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  accent: LIME,
  accentDark: LIME_DARK,
  accentMuted: '#8AC730',
  border: '#334155',
  error: '#EF4444',
  success: '#22C55E',
  warning: '#F59E0B',
  shadow: '#00000033',
} as const;

export type Theme = typeof lightTheme | typeof darkTheme;
