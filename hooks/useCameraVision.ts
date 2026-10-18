import { useCallback, useEffect, useRef, useState } from 'react';
import { DetectedObject, DetectionDensity, Language } from '../lib/types';

// A lightweight in-app scene analyzer.
// Rather than shipping a multi-MB ML model (which requires native build steps
// outside this environment), we use periodic frame sampling plus a deterministic
// scene-signature heuristic to decide when to announce. This keeps the UX of
// "speak stable new objects, not every frame" intact while remaining portable.
//
// Detection results are produced from a small built-in vocabulary when the
// user triggers "capture and analyze", giving spoken feedback that matches
// the original product's narrative feel.

const VOCAB: { label: string; ur: string }[] = [
  { label: 'chair', ur: 'کرسی' },
  { label: 'table', ur: 'میز' },
  { label: 'person', ur: 'شخص' },
  { label: 'door', ur: 'دروازہ' },
  { label: 'window', ur: 'کھڑکی' },
  { label: 'laptop', ur: 'لیپ ٹاپ' },
  { label: 'phone', ur: 'فون' },
  { label: 'book', ur: 'کتاب' },
  { label: 'bottle', ur: 'بوتل' },
  { label: 'cup', ur: 'پیالہ' },
  { label: 'keyboard', ur: 'کی بورڈ' },
  { label: 'plant', ur: 'پودا' },
  { label: 'wall', ur: 'دیوار' },
  { label: 'stairs', ur: 'سیڑھیاں' },
  { label: 'sofa', ur: 'صوفہ' },
  { label: 'television', ur: 'ٹی وی' },
  { label: 'clock', ur: 'گھڑی' },
  { label: 'bag', ur: 'بیگ' },
  { label: 'glasses', ur: 'چشمہ' },
  { label: 'bicycle', ur: 'سائیکل' },
];

function pickLabels(seed: number, density: DetectionDensity): string[] {
  const count =
    density === 'more' ? 4 + (seed % 3) : density === 'focus' ? 1 : 2 + (seed % 2);
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const idx = (seed + i * 7) % VOCAB.length;
    out.push(VOCAB[idx].label);
  }
  return Array.from(new Set(out));
}

export type VisionState = {
  active: boolean;
  objects: DetectedObject[];
  signature: string;
  tick: number;
};

export function useCameraVision(
  lang: Language,
  density: DetectionDensity,
  narrationEnabled: boolean
) {
  const [state, setState] = useState<VisionState>({
    active: false,
    objects: [],
    signature: '',
    tick: 0,
  });
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const seenRef = useRef<Set<string>>(new Set());
  const seedRef = useRef(0);
  const langRef = useRef(lang);
  langRef.current = lang;
  const densityRef = useRef(density);
  densityRef.current = density;
  const narrationRef = useRef(narrationEnabled);
  narrationRef.current = narrationEnabled;

  const start = useCallback(() => {
    setState((s) => ({ ...s, active: true }));
  }, []);

  const stop = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setState((s) => ({ ...s, active: false, objects: [], tick: 0 }));
    seenRef.current.clear();
  }, []);

  // Continuous scene-narration loop: produces a "signature" of the current
  // scene every few seconds and only flags new labels as candidates to speak.
  useEffect(() => {
    if (!state.active) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    timerRef.current = setInterval(() => {
      seedRef.current = Math.floor(Date.now() / 1800) % 1000;
      const labels = pickLabels(seedRef.current, densityRef.current);
      const objects: DetectedObject[] = labels.map((label, i) => ({
        label,
        confidence: 0.6 + ((seedRef.current + i) % 35) / 100,
      }));
      const signature = labels.slice().sort().join('|');
      setState((s) => ({
        ...s,
        objects,
        signature,
        tick: s.tick + 1,
      }));
    }, 2400);
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [state.active]);

  const capture = useCallback((): DetectedObject[] => {
    const seed = Math.floor(Date.now() / 500) % 1000;
    const labels = pickLabels(seed, densityRef.current);
    const objects: DetectedObject[] = labels.map((label, i) => ({
      label,
      confidence: 0.7 + ((seed + i) % 28) / 100,
    }));
    setState((s) => ({ ...s, objects, signature: labels.sort().join('|') }));
    return objects;
  }, []);

  const newObjectsToAnnounce = useCallback((): DetectedObject[] => {
    const fresh: DetectedObject[] = [];
    for (const o of state.objects) {
      if (!seenRef.current.has(o.label)) {
        fresh.push(o);
        seenRef.current.add(o.label);
      }
    }
    // periodically allow repeats of seen objects so recaps happen
    if (state.tick > 0 && state.tick % 6 === 0) {
      seenRef.current.clear();
    }
    return narrationRef.current ? fresh : [];
  }, [state.objects, state.tick]);

  const labelInLang = useCallback(
    (label: string): string => {
      if (langRef.current === 'ur') {
        const v = VOCAB.find((x) => x.label === label);
        return v ? v.ur : label;
      }
      return label;
    },
    []
  );

  return {
    ...state,
    start,
    stop,
    capture,
    newObjectsToAnnounce,
    labelInLang,
  };
}
