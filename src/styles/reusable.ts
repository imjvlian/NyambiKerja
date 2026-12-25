import { StyleSheet, TextStyle, ViewStyle } from 'react-native';
import type { Theme } from '../constants/colors';

// ============================================================
// Reusable StyleSheet objects (theme-agnostic structural styles)
// ============================================================

export const reusableStyles = StyleSheet.create({
  // Layout
  flex1: { flex: 1 },
  flexRow: { flexDirection: 'row' },
  flexColumn: { flexDirection: 'column' },
  itemsCenter: { alignItems: 'center' },
  itemsStart: { alignItems: 'flex-start' },
  itemsEnd: { alignItems: 'flex-end' },
  justifyCenter: { justifyContent: 'center' },
  justifyBetween: { justifyContent: 'space-between' },
  justifyAround: { justifyContent: 'space-around' },
  selfCenter: { alignSelf: 'center' },
  selfEnd: { alignSelf: 'flex-end' },
  wrap: { flexWrap: 'wrap' },

  // Spacing
  p4: { padding: 4 },
  p8: { padding: 8 },
  p12: { padding: 12 },
  p16: { padding: 16 },
  p20: { padding: 20 },
  p24: { padding: 24 },
  px16: { paddingHorizontal: 16 },
  py16: { paddingVertical: 16 },
  m8: { margin: 8 },
  m16: { margin: 16 },
  mb8: { marginBottom: 8 },
  mb12: { marginBottom: 12 },
  mb16: { marginBottom: 16 },
  mb20: { marginBottom: 20 },
  mb24: { marginBottom: 24 },
  mt8: { marginTop: 8 },
  mt16: { marginTop: 16 },
  mx8: { marginHorizontal: 8 },
  mx16: { marginHorizontal: 16 },

  // Sizing
  wFull: { width: '100%' },
  hFull: { height: '100%' },

  // Borders & radius
  borderNone: { borderWidth: 0 },
  rounded8: { borderRadius: 8 },
  rounded12: { borderRadius: 12 },
  rounded16: { borderRadius: 16 },
  rounded20: { borderRadius: 20 },
  overflowHidden: { overflow: 'hidden' },

  // Text alignment
  textCenter: { textAlign: 'center' },
  textLeft: { textAlign: 'left' },
  textRight: { textAlign: 'right' },

  // Common components
  cardBase: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  buttonBase: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputBase: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    fontSize: 16,
    minHeight: 52,
    borderWidth: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
  },
});

// ============================================================
// Theme-aware style generators
// ============================================================

export function themeStyles(theme: Theme) {
  return StyleSheet.create({
    // Container
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },

    // Typography
    textPrimary: {
      color: theme.textPrimary,
    } as TextStyle,
    textSecondary: {
      color: theme.textSecondary,
    } as TextStyle,
    textMuted: {
      color: theme.textMuted,
    } as TextStyle,

    h1: {
      fontSize: 28,
      fontWeight: '800',
      color: theme.textPrimary,
    } as TextStyle,
    h2: {
      fontSize: 24,
      fontWeight: '800',
      color: theme.textPrimary,
    } as TextStyle,
    h3: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.textPrimary,
    } as TextStyle,
    body: {
      fontSize: 14,
      color: theme.textPrimary,
    } as TextStyle,
    caption: {
      fontSize: 12,
      color: theme.textMuted,
    } as TextStyle,

    // Surfaces
    surface: {
      backgroundColor: theme.surface,
    } as ViewStyle,
    card: {
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
    } as ViewStyle,

    // Buttons
    btnPrimary: {
      backgroundColor: theme.accent,
    } as ViewStyle,
    btnOutline: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: theme.accent,
    } as ViewStyle,
    btnDanger: {
      backgroundColor: theme.error,
    } as ViewStyle,

    btnTextPrimary: {
      color: theme.background,
      fontWeight: '700',
      fontSize: 16,
    } as TextStyle,
    btnTextOutline: {
      color: theme.accent,
      fontWeight: '700',
      fontSize: 16,
    } as TextStyle,

    // Inputs
    inputContainer: {
      gap: 6,
    } as ViewStyle,
    inputLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: '#64748B',
    } as TextStyle,
    input: {
      backgroundColor: theme.surface,
      color: theme.textPrimary,
      borderColor: theme.border,
      borderWidth: 1,
      borderRadius: 12,
      paddingVertical: 14,
      paddingHorizontal: 14,
      fontSize: 16,
      minHeight: 52,
    } as TextStyle,
    inputError: {
      fontSize: 12,
      color: theme.error,
      marginTop: 4,
    } as TextStyle,

    // Badges
    badgeContainer: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 20,
      alignSelf: 'flex-start',
    } as ViewStyle,
    badgeText: {
      fontSize: 12,
      fontWeight: '700',
      textTransform: 'uppercase',
    } as TextStyle,

    // Divider row
    dividerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginVertical: 24,
    } as ViewStyle,
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: theme.border,
    } as ViewStyle,
    dividerText: {
      fontSize: 14,
      color: theme.textMuted,
      fontWeight: '500',
    } as TextStyle,
  });
}

export type ThemeStyles = ReturnType<typeof themeStyles>;
