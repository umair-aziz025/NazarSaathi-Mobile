import { ThemeMode } from './types';

export type Palette = {
  background: string;
  backgroundAlt: string;
  gradientFrom: string;
  gradientTo: string;
  surface: string;
  surfaceElevated: string;
  surfaceGlass: string;
  primary: string;
  primarySoft: string;
  primaryDeep: string;
  secondary: string;
  accent: string;
  success: string;
  warning: string;
  error: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderSoft: string;
  overlay: string;
  shadowColor: string;
  shadowOpacity: number;
  glowOpacity: number;
};

export const LIGHT: Palette = {
  background: '#F4F6F9',
  backgroundAlt: '#E9EEF5',
  gradientFrom: '#FAFBFD',
  gradientTo: '#E7EDF6',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceGlass: 'rgba(255,255,255,0.72)',
  primary: '#0E8A83',
  primarySoft: '#DFF3F1',
  primaryDeep: '#0A6B66',
  secondary: '#2A63C9',
  accent: '#E8833A',
  success: '#1F9D5B',
  warning: '#C77700',
  error: '#D64541',
  text: '#101828',
  textSecondary: '#475467',
  textMuted: '#8A94A6',
  border: '#E4E9F0',
  borderSoft: '#EEF2F7',
  overlay: 'rgba(16,24,40,0.5)',
  shadowColor: '#0E1B2C',
  shadowOpacity: 0.08,
  glowOpacity: 0.16,
};

export const DARK: Palette = {
  background: '#070D18',
  backgroundAlt: '#0C1424',
  gradientFrom: '#0B1424',
  gradientTo: '#060A12',
  surface: '#101A2C',
  surfaceElevated: '#16233A',
  surfaceGlass: 'rgba(22,35,58,0.66)',
  primary: '#2BD9CD',
  primarySoft: '#0F3835',
  primaryDeep: '#0E9C93',
  secondary: '#6E9BFF',
  accent: '#F5A962',
  success: '#38D39F',
  warning: '#F0B33E',
  error: '#F26B62',
  text: '#F2F6FB',
  textSecondary: '#AAB8CE',
  textMuted: '#64748B',
  border: '#1E2C46',
  borderSoft: '#16223A',
  overlay: 'rgba(0,0,0,0.65)',
  shadowColor: '#000000',
  shadowOpacity: 0.5,
  glowOpacity: 0.32,
};

// Resolve "system" against the device preference at the call site,
// so callers always receive a concrete light/dark palette.
export function paletteFor(theme: ThemeMode, systemDark: boolean): Palette {
  const mode: 'light' | 'dark' =
    theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;
  return mode === 'dark' ? DARK : LIGHT;
}

export function isDark(theme: ThemeMode, systemDark: boolean): boolean {
  return theme === 'system' ? systemDark : theme === 'dark';
}

export const RADIUS = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
  pill: 999,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const TYPO = {
  hero: { fontSize: 34, lineHeight: 40, fontWeight: '800' as const },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700' as const },
  h2: { fontSize: 20, lineHeight: 26, fontWeight: '700' as const },
  h3: { fontSize: 17, lineHeight: 24, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  bodyLg: { fontSize: 18, lineHeight: 26, fontWeight: '400' as const },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
  micro: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const },
  displayCta: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const },
};
