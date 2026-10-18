import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { CameraView } from 'expo-camera';
import { nativeVision, nativeVisionAvailable, type DetectionFrame } from '../lib/nativeVision';
import { sceneSignature, shouldAnnounceScene } from '../lib/visionGeometry';
import type { Language } from '../lib/types';

export type VisionStatus = 'unsupported' | 'stopped' | 'scanning' | 'detected' | 'no-result' | 'error';
type Config = {
  camera: React.RefObject<CameraView | null>;
  active: boolean;
  ready: boolean;
  facing: 'front' | 'back';
  language: Language;
  reading: boolean;
  narration: boolean;
  speaking: boolean;
  autoScan: boolean;
  announce: (en: string, ur: string) => void;
};
const ur: Record<string, string> = {
  Food: 'خوراک', Plant: 'پودا', Place: 'جگہ',
  'Home good': 'گھریلو چیز', 'Fashion good': 'لباس',
  'Unclassified object': 'غیر شناخت شدہ چیز',
};

/**
 * Expo Camera's takePictureAsync interrupts some Android camera previews.
 * Default to a continuous, unaltered CAMERA PREVIEW with user-triggered
 * analysis. Optional auto-sampling is opt-in and spaced out to reduce flashes.
 * True video-rate inference requires a future native frame processor.
 */
export function useLiveVision({
  camera, active, ready, facing, language, reading, narration, speaking, autoScan, announce,
}: Config) {
  const [frame, setFrame] = useState<DetectionFrame | null>(null);
  const [status, setStatus] = useState<VisionStatus>(nativeVisionAvailable ? 'stopped' : 'unsupported');
  const [error, setError] = useState('');
  const [lastRead, setLastRead] = useState('');
  const [samples, setSamples] = useState(0);
  const busy = useRef(false);
  const foreground = useRef(AppState.currentState !== 'background');
  const epoch = useRef(0);
  const lastSpoken = useRef(0);
  const lastSignature = useRef('');
  const current = useRef({ active, ready, reading, narration, speaking, announce, language, facing });
  current.current = { active, ready, reading, narration, speaking, announce, language, facing };

  const takeSample = useCallback(async (shouldRead = false) => {
    if (busy.current || !nativeVision || !nativeVisionAvailable ||
        !current.current.active || !current.current.ready ||
        !foreground.current || !camera.current) return;
    busy.current = true;
    const run = epoch.current;
    let uri: string | null = null;
    try {
      setStatus('scanning');
      // No animated shutter; sampling isn't a full-rate native frame processor.
      const picture = await camera.current.takePictureAsync({
        quality: .4, skipProcessing: false, shutterSound: false,
      });
      if (!picture?.uri) throw new Error('Camera did not return an image');
      uri = picture.uri;
      if (shouldRead) {
        const result = await nativeVision.recognizeText(uri);
        if (run !== epoch.current) return;
        const content = result.text.trim();
        setLastRead(content);
        current.current.announce(content ? 'Text: ' + content : 'No readable English text found.',
          content ? 'متن: ' + content : 'انگریزی متن واضح نہیں ملا۔');
        setStatus('no-result');
      } else {
        const result = await nativeVision.detect(uri);
        if (run !== epoch.current) return;
        setFrame(result);
        setSamples(n => n + 1);
        const classified = result.objects.filter(o => o.hasClass && o.confidence >= .45);
        setStatus(classified.length ? 'detected' : 'no-result');
        const signature = sceneSignature(classified), now = Date.now();
        if (current.current.narration && !current.current.speaking) {
          if (classified.length && shouldAnnounceScene(signature,lastSignature.current,now,lastSpoken.current)) {
            lastSignature.current = signature;
            lastSpoken.current = now;
            const labels = Array.from(new Set(classified.map(x => x.label))).slice(0,3);
            current.current.announce(
              'Possible categories: ' + labels.join(', ') + '.',
              'ممکنہ چیزیں: ' + labels.map(x => ur[x] || x).join('، ') + '۔');
          } else if (!classified.length && now - lastSpoken.current > 26000) {
            lastSignature.current = '';
            lastSpoken.current = now;
            current.current.announce(
              'No object category identified confidently. The scene may still contain obstacles.',
              'کوئی چیز اعتماد کے ساتھ شناخت نہیں ہوئی۔ سامنے رکاوٹیں پھر بھی ہو سکتی ہیں۔');
          }
        }
      }
      setError('');
    } catch (e) {
      if (run === epoch.current) {
        setError(e instanceof Error ? e.message : String(e));
        setStatus('error');
      }
    } finally {
      if (uri) void nativeVision.removeTemporaryPhoto(uri).catch(() => {});
      busy.current = false;
    }
  }, [camera]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', s => { foreground.current = s === 'active'; });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!active) {
      epoch.current++;
      setFrame(null);
      setStatus(nativeVisionAvailable ? 'stopped' : 'unsupported');
    } else if (!nativeVisionAvailable) {
      setStatus('unsupported');
    }
  }, [active]);

  useEffect(() => {
    if (!active || !ready || reading || !autoScan || !nativeVisionAvailable) return;
    let disposed = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const sample = async () => {
      if (disposed) return;
      await takeSample(false);
      if (!disposed) timer = setTimeout(sample, 8000);
    };
    timer = setTimeout(sample, 2600);
    return () => { disposed = true; if (timer) clearTimeout(timer); };
  }, [active, ready, reading, autoScan, facing, takeSample]);

  return { frame, status, error, lastRead, samples, takeSample, available: nativeVisionAvailable };
}
