// DocuNest 2.0 — Neon Premium Minimal design tokens.
// Source of truth for every screen. Background #090B16, violet -> blue
// gradient #8757FF -> #398BFF, cyan accent #39D9E8, Plus Jakarta Sans.
import { StyleSheet } from 'react-native';

export const colors = {
  bg: '#090B16',
  bgDeep: '#07081A',
  surface: '#12172A',
  surface2: '#1A2140',
  surfaceGlass: 'rgba(18,23,42,0.85)',
  border: 'rgba(146,154,181,0.22)',
  borderStrong: 'rgba(135,87,255,0.45)',
  violet: '#8757FF',
  blue: '#398BFF',
  cyan: '#39D9E8',
  gradient: ['#8757FF', '#398BFF'] as const,
  gradientSoft: ['#8757FF', '#398BFF', '#39D9E8'] as const,
  text: '#F5F5FF',
  secondary: '#929AB5',
  muted: '#6B7390',
  success: '#34D399',
  warning: '#FBBF24',
  danger: '#F87171',
  dangerDeep: '#DC2626',
  white: '#FFFFFF',
} as const;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const radius = { sm: 12, md: 16, lg: 20, xl: 24, pill: 999 } as const;

export const motion = {
  splashRevealMs: 600,
  cardEntranceMs: 350,
  screenTransitionMs: 300,
  scannerBeamMs: 1800,
  aiOrbMs: 2000,
  buttonMs: 150,
  documentOpenMs: 350,
  notificationMs: 300,
} as const;

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20, paddingTop: 56 },
  screenScroll: { flex: 1, backgroundColor: colors.bg },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, fontFamily: fonts.extraBold, letterSpacing: -0.3 },
  subtitle: { fontSize: 15, color: colors.secondary, marginTop: 8, lineHeight: 22, fontFamily: fonts.regular },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.text, fontFamily: fonts.bold },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 16,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    fontSize: 16,
    color: colors.text,
    fontFamily: fonts.regular,
  },
  inputLabel: { fontWeight: '600', color: colors.text, marginTop: 18, marginBottom: 8, fontFamily: fonts.semiBold, fontSize: 14 },
  body: { color: colors.secondary, lineHeight: 21, fontSize: 14, fontFamily: fonts.regular },
  note: { color: colors.muted, fontSize: 12, lineHeight: 18, fontFamily: fonts.regular },
  link: { color: colors.cyan, fontWeight: '600', fontFamily: fonts.semiBold },
});
