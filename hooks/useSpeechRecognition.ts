import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { Language } from '../lib/types';

// Web Speech API typing (web only). On native, recognition is unsupported
// in this build; we surface a graceful "unsupported" state.
type SR = {
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
};

declare global {
  interface Window {
    SpeechRecognition?: { new (): SR };
    webkitSpeechRecognition?: { new (): SR };
  }
}

export type SpeechState = {
  supported: boolean;
  listening: boolean;
  transcript: string;
  error: string | null;
};

export function useSpeechRecognition(lang: Language) {
  const [state, setState] = useState<SpeechState>({
    supported: false,
    listening: false,
    transcript: '',
    error: null,
  });
  const recRef = useRef<SR | null>(null);
  const langRef = useRef(lang);
  langRef.current = lang;

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const w = window as any;
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setState((s) => ({ ...s, supported: false }));
      return;
    }
    setState((s) => ({ ...s, supported: true }));
  }, []);

  const start = useCallback(() => {
    if (Platform.OS !== 'web') return;
    const w = window as any;
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setState((s) => ({ ...s, error: 'unsupported' }));
      return;
    }
    try {
      recRef.current?.abort();
    } catch {
      // ignore
    }
    const rec = new Ctor();
    rec.lang = langRef.current === 'ur' ? 'ur-PK' : 'en-US';
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onstart = () => setState((s) => ({ ...s, listening: true, error: null }));
    rec.onend = () => setState((s) => ({ ...s, listening: false }));
    rec.onerror = (e: any) =>
      setState((s) => ({ ...s, listening: false, error: String(e?.error || 'error') }));
    rec.onresult = (e: any) => {
      try {
        const r = e?.results?.[0]?.[0]?.transcript;
        if (r) setState((s) => ({ ...s, transcript: r }));
      } catch {
        // ignore
      }
    };

    recRef.current = rec;
    try {
      rec.start();
    } catch (err) {
      setState((s) => ({ ...s, error: String(err) }));
    }
  }, []);

  const stop = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {
      // ignore
    }
    setState((s) => ({ ...s, listening: false }));
  }, []);

  const clearTranscript = useCallback(() => {
    setState((s) => ({ ...s, transcript: '' }));
  }, []);

  return { ...state, start, stop, clearTranscript };
}
