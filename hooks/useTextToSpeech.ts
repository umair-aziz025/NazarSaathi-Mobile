import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Speech from 'expo-speech';
import type { Language } from '../lib/types';

/**
 * Only one utterance can own the speaker. Stale completion callbacks are
 * ignored, and the previous utterance is stopped before any new one starts.
 */
export function useTextToSpeech(lang: Language) {
  const [speaking, setSpeaking] = useState(false);
  const langRef = useRef(lang);
  const generation = useRef(0);
  const lastSpeech = useRef({ text: '', at: 0 });
  langRef.current = lang;

  const stop = useCallback(() => {
    generation.current += 1;
    try {
      if (Platform.OS === 'web') window.speechSynthesis?.cancel();
      else void Speech.stop();
    } catch {}
    setSpeaking(false);
  }, []);

  const speak = useCallback((text: string, onDone?: () => void) => {
    const message = text.trim();
    if (!message) { onDone?.(); return; }
    const now = Date.now();
    // Suppress duplicate announcements triggered by repeated UI effects.
    if (lastSpeech.current.text === message && now - lastSpeech.current.at < 2200) {
      return;
    }
    lastSpeech.current = { text: message, at: now };
    const id = ++generation.current;
    try {
      if (Platform.OS === 'web') window.speechSynthesis?.cancel();
      else void Speech.stop();
    } catch {}
    setSpeaking(true);
    const done = () => {
      if (generation.current !== id) return;
      setSpeaking(false);
      onDone?.();
    };
    try {
      if (Platform.OS === 'web') {
        const synth = window.speechSynthesis;
        if (!synth) { done(); return; }
        const utterance = new SpeechSynthesisUtterance(message);
        utterance.lang = langRef.current === 'ur' ? 'ur-PK' : 'en-US';
        utterance.rate = .95;
        utterance.onend = done;
        utterance.onerror = done;
        synth.speak(utterance);
      } else {
        Speech.speak(message, {
          language: langRef.current === 'ur' ? 'ur-PK' : 'en-US',
          rate: .95, onDone: done, onError: done, onStopped: done,
        });
      }
    } catch { done(); }
  }, []);

  useEffect(() => () => {
    generation.current++;
    try {
      if (Platform.OS === 'web') window.speechSynthesis?.cancel();
      else void Speech.stop();
    } catch {}
  }, []);

  return { speaking, speak, stop };
}
