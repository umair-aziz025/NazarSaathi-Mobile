import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
} from 'react';
import { useColorScheme } from 'react-native';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { useSettings } from '../lib/settings';
import { AppSettings, Language } from '../lib/types';
import { useTextToSpeech } from './useTextToSpeech';
import { paletteFor, isDark, Palette } from '../lib/theme';

type SettingsContextValue = {
  settings: AppSettings;
  loaded: boolean;
  update: (patch: Partial<AppSettings>) => void;
  reset: () => void;
  speak: (text: string, onDone?: () => void) => void;
  stopSpeaking: () => void;
  speaking: boolean;
  announceLocalized: (en: string, ur: string) => void;
  palette: Palette;
  systemDark: boolean;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const { settings, update, reset, loaded } = useSettings();
  const { speak, stop, speaking } = useTextToSpeech(settings.language);
  const systemScheme = useColorScheme();
  const systemDark = systemScheme === 'dark'; // prefer a bright accessible surface when the device has no preference
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const palette = paletteFor(settings.theme, systemDark);
  const dark = isDark(settings.theme, systemDark);

  // Keep the app's root background in sync so overscroll/gutters match.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(palette.background).catch(() => {});
  }, [palette.background]);

  const announceLocalized = useCallback(
    (en: string, ur: string) => {
      const s = settingsRef.current;
      if (!s.spokenFeedbackEnabled) return;
      speak(s.language === 'ur' ? ur : en);
    },
    [speak]
  );

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      loaded,
      update,
      reset,
      speak,
      stopSpeaking: stop,
      speaking,
      announceLocalized,
      palette,
      systemDark,
    }),
    [
      settings,
      loaded,
      update,
      reset,
      speak,
      stop,
      speaking,
      announceLocalized,
      palette,
      systemDark,
    ]
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useAppSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useAppSettings must be used within SettingsProvider');
  }
  return ctx;
}

export function useLang(): Language {
  const { settings } = useAppSettings();
  return settings.language;
}
