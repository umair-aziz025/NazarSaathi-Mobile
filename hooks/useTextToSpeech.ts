import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Speech from 'expo-speech';
import { Language } from '../lib/types';

export type SpeakState = {
  speaking: boolean;
};

export function useTextToSpeech(lang: Language) {
  const [speaking, setSpeaking] = useState(false);
  const langRef = useRef(lang);
  langRef.current = lang;
  const queueRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const speak = useCallback(
    (text: string, onDone?: () => void) => {
      if (!text) {
        onDone?.();
        return;
      }
      setSpeaking(true);
      if (Platform.OS === 'web') {
        try {
          const synth = window.speechSynthesis;
          if (!synth) {
            setSpeaking(false);
            onDone?.();
            return;
          }
          synth.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = langRef.current === 'ur' ? 'ur-PK' : 'en-US';
          u.rate = 0.95;
          u.onend = () => {
            setSpeaking(false);
            onDone?.();
          };
          u.onerror = () => {
            setSpeaking(false);
            onDone?.();
          };
          synth.speak(u);
        } catch {
          setSpeaking(false);
          onDone?.();
        }
      } else {
        Speech.speak(text, {
          language: langRef.current === 'ur' ? 'ur-PK' : 'en-US',
          rate: 0.95,
          onDone: () => {
            setSpeaking(false);
            onDone?.();
          },
        });
      }
    },
    []
  );

  const stop = useCallback(() => {
    if (queueRef.current) {
      clearTimeout(queueRef.current);
      queueRef.current = null;
    }
    if (Platform.OS === 'web') {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // ignore
      }
    } else {
      Speech.stop();
    }
    setSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      if (Platform.OS === 'web') {
        try {
          window.speechSynthesis?.cancel();
        } catch {
          // ignore
        }
      } else {
        Speech.stop();
      }
    };
  }, []);

  return { speaking, speak, stop };
}
