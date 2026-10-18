import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import type { Language } from '../lib/types';
import { nativeVision, nativeVisionAvailable, requestNativeMicrophone } from '../lib/nativeVision';

type WebSpeech = {
  start(): void; stop(): void; abort(): void;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
};
export type SpeechState = {
  supported: boolean; listening: boolean; transcript: string; error: string | null;
  resultId: number;
};

/**
 * Explicit, single-turn recognition. A result ends the microphone session and
 * never automatically reopens it. This prevents ASR hearing its own TTS reply,
 * accidental command loops and repeated phone vibrations.
 */
export function useSpeechRecognition(lang: Language, isSpeaking = false) {
  const [state, setState] = useState<SpeechState>({
    supported: false, listening: false, transcript: '', error: null, resultId: 0,
  });
  const sessionActive = useRef(false);
  const sessionId = useRef(0);
  const webSpeech = useRef<WebSpeech | null>(null);
  const langRef = useRef(lang);
  const speakingRef = useRef(isSpeaking);
  langRef.current = lang;
  speakingRef.current = isSpeaking;

  const abort = useCallback(() => {
    sessionActive.current = false;
    sessionId.current++;
    try {
      if (Platform.OS === 'android') nativeVision?.abortListening();
      if (Platform.OS === 'web') webSpeech.current?.abort();
    } catch {}
    setState(s => ({ ...s, listening: false }));
  }, []);

  useEffect(() => {
    const supported = Platform.OS === 'android'
      ? !!nativeVisionAvailable && !!nativeVision?.speechAvailable()
      : Platform.OS === 'web'
        ? !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
        : false;
    setState(s => ({ ...s, supported }));
    if (Platform.OS !== 'android' || !nativeVision) return;

    const a = nativeVision.addListener?.('onSpeechStart', () => {
      if (sessionActive.current) setState(s => ({ ...s, listening: true, error: null }));
    });
    const b = nativeVision.addListener?.('onSpeechResult', (e: {text?: string}) => {
      if (!sessionActive.current || !e.text?.trim()) return;
      sessionActive.current = false;
      setState(s => ({
        ...s, listening: false, transcript: e.text!.trim(), resultId: s.resultId + 1,
      }));
    });
    const c = nativeVision.addListener?.('onSpeechEnd', () => {
      sessionActive.current = false;
      setState(s => ({ ...s, listening: false }));
    });
    const d = nativeVision.addListener?.('onSpeechError', (e: {error?: string}) => {
      if (!sessionActive.current) return;
      sessionActive.current = false;
      setState(s => ({ ...s, listening: false, error: String(e.error || 'Recognition failed') }));
    });
    return () => {
      a?.remove(); b?.remove(); c?.remove(); d?.remove();
      sessionActive.current = false;
      nativeVision.abortListening();
    };
  }, []);

  useEffect(() => {
    if (isSpeaking && sessionActive.current) abort();
  }, [isSpeaking, abort]);

  // Locale changes should never reactivate the microphone.
  useEffect(() => {
    if (sessionActive.current) abort();
  }, [lang, abort]);

  const start = useCallback(async () => {
    if (sessionActive.current || speakingRef.current) return;
    if (Platform.OS === 'android') {
      if (!nativeVisionAvailable || !nativeVision?.speechAvailable()) {
        setState(s => ({ ...s, error: 'Android speech service is unavailable.' }));
        return;
      }
      if (!await requestNativeMicrophone()) {
        setState(s => ({ ...s, error: 'Microphone permission not granted.' }));
        return;
      }
    }
    const id = ++sessionId.current;
    sessionActive.current = true;
    setState(s => ({ ...s, listening: true, error: null, transcript: '' }));
    try {
      if (Platform.OS === 'android') {
        nativeVision!.startListening(langRef.current === 'ur' ? 'ur-PK' : 'en-US');
      } else if (Platform.OS === 'web') {
        const w = window as any;
        const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
        if (!Ctor) throw new Error('Browser speech service unavailable');
        const r: WebSpeech = new Ctor();
        webSpeech.current = r;
        r.lang = langRef.current === 'ur' ? 'ur-PK' : 'en-US';
        r.continuous = false;
        r.interimResults = false;
        r.maxAlternatives = 1;
        r.onstart = () => {
          if (sessionActive.current && id === sessionId.current)
            setState(s => ({ ...s, listening: true }));
        };
        r.onresult = (e: any) => {
          if (!sessionActive.current || id !== sessionId.current) return;
          const text = String(e.results?.[0]?.[0]?.transcript || '').trim();
          sessionActive.current = false;
          if (text) setState(s => ({
            ...s, listening: false, transcript: text, resultId: s.resultId + 1,
          }));
          else setState(s => ({ ...s, listening: false }));
        };
        r.onerror = (e: any) => {
          if (!sessionActive.current || id !== sessionId.current) return;
          sessionActive.current = false;
          setState(s => ({ ...s, error: String(e.error || 'Speech error'), listening: false }));
        };
        r.onend = () => {
          if (id === sessionId.current) {
            sessionActive.current = false;
            setState(s => ({ ...s, listening: false }));
          }
        };
        r.start();
      } else {
        throw new Error('Voice recognition requires Android or a supported browser');
      }
    } catch (e) {
      sessionActive.current = false;
      setState(s => ({ ...s, listening: false, error: String(e) }));
    }
  }, []);

  const stop = abort;
  const clearTranscript = useCallback(() => {
    setState(s => ({ ...s, transcript: '' }));
  }, []);
  return { ...state, start, stop, clearTranscript };
}
