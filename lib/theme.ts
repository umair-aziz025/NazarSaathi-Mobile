import { ThemeMode } from './types';

export type Palette = {
  background: string; backgroundAlt: string; gradientFrom: string; gradientTo: string;
  surface: string; surfaceElevated: string; surfaceGlass: string;
  primary: string; primarySoft: string; primaryDeep: string; secondary: string;
  accent: string; success: string; warning: string; error: string;
  text: string; textSecondary: string; textMuted: string;
  border: string; borderSoft: string; overlay: string; shadowColor: string;
  shadowOpacity: number; glowOpacity: number;
};

export const LIGHT: Palette = {
  background: '#F5F8F7',
  backgroundAlt: '#ECF3F1',
  gradientFrom: '#F9FBFC',
  gradientTo: '#E9F5F2',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceGlass: 'rgba(255,255,255,0.91)',
  primary: '#087566',
  primarySoft: '#E0F5EE',
  primaryDeep: '#07584E',
  secondary: '#6254CB',
  accent: '#C96C3A',
  success: '#147D63',
  warning: '#A6650C',
  error: '#C33B47',
  text: '#102C33',
  textSecondary: '#45616A',
  textMuted: '#627B82',
  border: '#DBE7E4',
  borderSoft: '#EDF3F1',
  overlay: 'rgba(8,22,29,0.79)',
  shadowColor: '#183A3B',
  shadowOpacity: 0.075,
  glowOpacity: 0.18,
};

export const DARK: Palette = {
  background: '#071720',
  backgroundAlt: '#0B222D',
  gradientFrom: '#0D3037',
  gradientTo: '#09141F',
  surface: '#102733',
  surfaceElevated: '#19333F',
  surfaceGlass: 'rgba(17,42,53,0.91)',
  primary: '#8CF4D1',
  primarySoft: '#17433F',
  primaryDeep: '#64D6B2',
  secondary: '#B5A9FF',
  accent: '#F4B181',
  success: '#72E5BB',
  warning: '#F1BE74',
  error: '#FF8993',
  text: '#F4FAFA',
  textSecondary: '#BCD1D5',
  textMuted: '#94AFB5',
  border: '#2A4550',
  borderSoft: '#1F3B47',
  overlay: 'rgba(2,10,17,0.78)',
  shadowColor: '#000000',
  shadowOpacity: 0.32,
  glowOpacity: 0.3,
};

export function paletteFor(theme: ThemeMode, systemDark: boolean): Palette {
  const dark = theme === 'system' ? systemDark : theme === 'dark';
  return dark ? DARK : LIGHT;
}
export function isDark(theme: ThemeMode, systemDark: boolean): boolean {
  return theme === 'system' ? systemDark : theme === 'dark';
}

export const RADIUS = { sm: 12, md: 18, lg: 25, xl: 32, pill: 999 };
export const SPACING = { xs: 5, sm: 10, md: 16, lg: 22, xl: 30, xxl: 48 };
export const TYPO = {
  hero: { fontSize: 35, lineHeight: 43, fontWeight: '800' as const },
  title: { fontSize: 29, lineHeight: 36, fontWeight: '800' as const },
  h2: { fontSize: 21, lineHeight: 28, fontWeight: '700' as const },
  h3: { fontSize: 17, lineHeight: 25, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 24, fontWeight: '400' as const },
  bodyLg: { fontSize: 17, lineHeight: 26, fontWeight: '400' as const },
  label: { fontSize: 14, lineHeight: 21, fontWeight: '700' as const },
  caption: { fontSize: 13, lineHeight: 20, fontWeight: '400' as const },
  micro: { fontSize: 11, lineHeight: 17, fontWeight: '700' as const },
  displayCta: { fontSize: 17, lineHeight: 24, fontWeight: '800' as const },
};