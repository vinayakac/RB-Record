export const Colors = {
  primary: '#FF3B30',
  primaryDark: '#D70015',
  primaryLight: '#FF6B6B',
  secondary: '#1A1A1A',
  accent: '#FF9500',
  success: '#34C759',
  warning: '#FFCC00',
  error: '#FF3B30',
  background: '#000000',
  surface: '#1A1A1A',
  surfaceLight: '#2A2A2A',
  surfaceLighter: '#3A3A3A',
  text: '#FFFFFF',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',
  border: '#27272A',
  overlay: 'rgba(0,0,0,0.7)',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const FontSizes = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
  xxl: 28,
  xxxl: 36,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const FontFamilies = {
  regular: 'Poppins-Regular',
  medium: 'Poppins-Medium',
  bold: 'Poppins-Bold',
} as const;
