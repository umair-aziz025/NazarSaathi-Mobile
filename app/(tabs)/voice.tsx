import { useCallback, useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Mic,
  MicOff,
  Volume2,
  Sparkles,
  ChevronRight,
  AlertTriangle,
  ListChecks,
} from 'lucide-react-native';
import { useAppSettings, useLang } from '@/hooks/useAppSettings';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { SPACING, TYPO, RADIUS, isDark } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { haptic, hapticNotify } from '@/lib/haptics';
import { parseVoiceCommand, ALL_COMMAND_PHRASES } from '@/lib/voiceCommands';
import { logUsage } from '@/lib/supabase';
import { AppSettings } from '@/lib/types';

type LogEntry = { text: string; action: string; matched: boolean; time: number };

export default function VoiceScreen() {
  const {
    settings,
    update,
    speak,
    speaking,
    announceLocalized,
    stopSpeaking,
    palette,
    systemDark,
  } = useAppSettings();
  const lang = useLang();
  const sr = useSpeechRecognition(lang);
  const [history, setHistory] = useState<LogEntry[]>([]);
  const [showCommands, setShowCommands] = useState(false);
  const pulse = useRef(new Animated.Value(0)).current;
  const settingsRef = useRef<AppSettings>(settings);
  settingsRef.current = settings;

  useEffect(() => {
    logUsage('voice_view', lang);
  }, [lang]);

  // Pulse animation while listening.
  useEffect(() => {
    if (sr.listening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1,
            duration: 700,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
          }),
          Animated.timing(pulse, {
            toValue: 0,
            duration: 700,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
          }),
        ])
      ).start();
    } else {
      Animated.timing(pulse, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    }
  }, [sr.listening, pulse]);

  const dispatchCommand = useCallback(
    (action: string, raw: string) => {
      const s = settingsRef.current;
      const confirm = (en: string, ur: string) =>
        announceLocalized(en, ur);

      switch (action) {
        case 'flip_camera':
          update({
            cameraFacing: s.cameraFacing === 'back' ? 'front' : 'back',
          });
          confirm(
            s.cameraFacing === 'back' ? t('cameraFlippedToFront', 'en') : t('cameraFlippedToBack', 'en'),
            s.cameraFacing === 'back' ? t('cameraFlippedToFront', 'ur') : t('cameraFlippedToBack', 'ur')
          );
          break;
        case 'front_camera':
          update({ cameraFacing: 'front' });
          confirm(t('cameraFlippedToFront', 'en'), t('cameraFlippedToFront', 'ur'));
          break;
        case 'back_camera':
          update({ cameraFacing: 'back' });
          confirm(t('cameraFlippedToBack', 'en'), t('cameraFlippedToBack', 'ur'));
          break;
        case 'speak_urdu':
          update({ language: 'ur' });
          confirm(t('spokenLanguageSwitched', 'en'), t('spokenLanguageSwitched', 'ur'));
          break;
        case 'speak_english':
          update({ language: 'en' });
          confirm(t('spokenLanguageSwitched', 'en'), t('spokenLanguageSwitched', 'ur'));
          break;
        case 'light_theme':
          update({ theme: 'light' });
          confirm(t('themeSwitchedLight', 'en'), t('themeSwitchedLight', 'ur'));
          break;
        case 'dark_theme':
          update({ theme: 'dark' });
          confirm(t('themeSwitchedDark', 'en'), t('themeSwitchedDark', 'ur'));
          break;
        case 'fast_model':
          update({ modelSpeed: 'fast' });
          confirm(t('modelSwitchedFast', 'en'), t('modelSwitchedFast', 'ur'));
          break;
        case 'detailed_model':
          update({ modelSpeed: 'detailed' });
          confirm(t('modelSwitchedDetailed', 'en'), t('modelSwitchedDetailed', 'ur'));
          break;
        case 'zoom_in':
          update({ zoom: Math.min(3, s.zoom + 0.5) });
          confirm(t('zoomIncreased', 'en'), t('zoomIncreased', 'ur'));
          break;
        case 'zoom_out':
          update({ zoom: Math.max(1, s.zoom - 0.5) });
          confirm(t('zoomDecreased', 'en'), t('zoomDecreased', 'ur'));
          break;
        case 'focus_assist_on':
          update({ density: 'focus' });
          confirm(t('focusAssistOn', 'en'), t('focusAssistOn', 'ur'));
          break;
        case 'more_detections':
          update({ density: 'more' });
          confirm(t('moreDetectionsOn', 'en'), t('moreDetectionsOn', 'ur'));
          break;
        case 'pause_descriptions':
          update({ narrationEnabled: false });
          confirm(t('narrationPaused', 'en'), t('narrationPaused', 'ur'));
          break;
        case 'describe_continuously':
          update({ narrationEnabled: true });
          confirm(t('narrationResumed', 'en'), t('narrationResumed', 'ur'));
          break;
        case 'reading_mode':
        case 'start_reading':
          update({ visionMode: 'reading' });
          confirm(t('readingModeActive', 'en'), t('readingModeActive', 'ur'));
          break;
        case 'look_mode':
          update({ visionMode: 'look' });
          confirm(t('lookModeActive', 'en'), t('lookModeActive', 'ur'));
          break;
        case 'capture':
        case 'take_picture_read':
        case 'read_this':
          confirm(t('photoCaptured', 'en'), t('photoCaptured', 'ur'));
          break;
        case 'available_functions':
          speak(
            lang === 'ur'
              ? 'آپ کہہ سکتے ہیں: کیمرہ پلٹیں، زوم بڑھاؤ، بیان بند کرو، اردو بولو، سفید تھیم، تصویر کھینچو۔'
              : 'You can say: flip camera, zoom in, pause descriptions, speak Urdu, light theme, take a picture.'
          );
          break;
        case 'current_settings':
          speak(
            lang === 'ur'
              ? `زبان اردو، تھیم ${isDark(s.theme, systemDark) ? 'گہرا' : 'سفید'}، بیان ${s.narrationEnabled ? 'چالو' : 'بند'}۔`
              : `Language ${s.language}, theme ${isDark(s.theme, systemDark) ? 'dark' : 'light'}, narration ${s.narrationEnabled ? 'on' : 'off'}.`
          );
          break;
        case 'help':
          speak(
            lang === 'ur'
              ? 'مدد: کیمرہ چلائیں، آواز سے حکم دیں، یا چیک پوائنٹس دیکھیں۔'
              : 'Help: start the camera, give a voice command, or view checkpoints.'
          );
          break;
        case 'what_is_in_front':
          speak(
            lang === 'ur'
              ? 'سامنے دیکھنے کے لیے ویژن ٹیب کھولیں اور کیمرہ چلائیں۔'
              : 'Open the Vision tab and start the camera to see what is in front.'
          );
          break;
        case 'unrecognized':
          confirm(t('unrecognized', 'en'), t('unrecognized', 'ur'));
          break;
        default:
          break;
      }
      hapticNotify(action !== 'unrecognized' && action !== 'noop');
    },
    [update, announceLocalized, speak, lang]
  );

  // Handle a finalized transcript.
  useEffect(() => {
    if (!sr.transcript) return;
    const result = parseVoiceCommand(sr.transcript, lang);
    const entry: LogEntry = {
      text: sr.transcript,
      action: result.action,
      matched: result.matched,
      time: Date.now(),
    };
    setHistory((h) => [entry, ...h].slice(0, 8));
    logUsage('voice_command', lang, result.action);
    dispatchCommand(result.action, result.rawText);
  }, [sr.transcript, lang, dispatchCommand]);

  const onMicTap = useCallback(() => {
    haptic('medium');
    stopSpeaking();
    sr.clearTranscript();
    sr.start();
  }, [sr, stopSpeaking]);

  const unsupportedOnNative = Platform.OS !== 'web' && !sr.supported;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: palette.background }]}
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={{
            color: palette.text,
            ...TYPO.title,
            fontFamily: 'Jakarta-ExtraBold',
          }}
        >
          {t('voiceCompanionTitle', lang)}
        </Text>
        <Text
          style={{
            color: palette.textSecondary,
            ...TYPO.body,
            marginTop: SPACING.xs,
          }}
        >
          {t('voiceCompanionBody', lang)}
        </Text>

        <View style={styles.micStage}>
          <Pressable onPress={onMicTap} disabled={unsupportedOnNative}>
            <Animated.View
              style={[
                styles.micRing,
                {
                  borderColor: sr.listening ? palette.primary : palette.border,
                  backgroundColor: sr.listening
                    ? palette.primarySoft
                    : palette.surface,
                  transform: [
                    {
                      scale: pulse.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.08],
                      }),
                    },
                  ],
                },
              ]}
            >
              {sr.listening ? (
                <Mic color={palette.primary} size={44} strokeWidth={2.2} />
              ) : (
                <Mic color={palette.textSecondary} size={44} strokeWidth={2} />
              )}
            </Animated.View>
          </Pressable>
          <Text
            style={{
              color: sr.listening ? palette.primary : palette.textSecondary,
              ...TYPO.h3,
              marginTop: SPACING.md,
            }}
          >
            {sr.listening ? t('listening', lang) : t('notListening', lang)}
          </Text>
          <Text
            style={{
              color: palette.textMuted,
              ...TYPO.caption,
              marginTop: 4,
              textAlign: 'center',
            }}
          >
            {t('sayToHearMenu', lang)}
          </Text>
        </View>

        {unsupportedOnNative ? (
          <Card
            palette={palette}
            elevated
            style={{ marginTop: SPACING.md }}
          >
            <View style={styles.warnRow}>
              <AlertTriangle color={palette.warning} size={18} strokeWidth={2} />
              <Text
                style={{
                  color: palette.textSecondary,
                  ...TYPO.body,
                  marginLeft: SPACING.sm,
                  flex: 1,
                }}
              >
                {t('micBlocked', lang)}
              </Text>
            </View>
          </Card>
        ) : null}

        {sr.transcript ? (
          <Card palette={palette} elevated style={{ marginTop: SPACING.md }}>
            <Text style={{ color: palette.textMuted, ...TYPO.micro }}>
              {t('lastHeard', lang)}
            </Text>
            <Text
              style={{
                color: palette.text,
                ...TYPO.bodyLg,
                marginTop: 4,
              }}
            >
              {sr.transcript}
            </Text>
          </Card>
        ) : null}

        <View style={styles.historyHeader}>
          <Text style={{ color: palette.text, ...TYPO.h3 }}>
            {lang === 'ur' ? 'حالیہ احکامات' : 'Recent commands'}
          </Text>
          <Pressable
            onPress={() => {
              haptic('light');
              setShowCommands((v) => !v);
            }}
          >
            <View style={styles.commandsToggle}>
              <ListChecks color={palette.primary} size={16} strokeWidth={2} />
              <Text style={{ color: palette.primary, ...TYPO.label }}>
                {showCommands
                  ? lang === 'ur'
                    ? 'چھپائیں'
                    : 'Hide'
                  : lang === 'ur'
                  ? 'سب دیکھیں'
                  : 'Show all'}
              </Text>
            </View>
          </Pressable>
        </View>

        {history.length === 0 ? (
          <Text style={{ color: palette.textMuted, ...TYPO.caption }}>
            {lang === 'ur' ? 'ابھی کوئی حکم نہیں۔' : 'No commands yet.'}
          </Text>
        ) : (
          <View style={{ gap: SPACING.xs }}>
            {history.map((h, i) => (
              <View
                key={`${h.time}-${i}`}
                style={[
                  styles.historyRow,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  },
                ]}
              >
                <View style={styles.historyTextWrap}>
                  <Text
                    style={{ color: palette.text, ...TYPO.body }}
                    numberOfLines={1}
                  >
                    {h.text}
                  </Text>
                  <Text style={{ color: palette.textMuted, ...TYPO.micro }}>
                    {h.matched ? h.action : t('unrecognized', lang)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor: h.matched
                        ? palette.success
                        : palette.error,
                    },
                  ]}
                />
              </View>
            ))}
          </View>
        )}

        {showCommands ? (
          <Card palette={palette} elevated style={{ marginTop: SPACING.md }}>
            <Text style={{ color: palette.text, ...TYPO.h3, marginBottom: SPACING.sm }}>
              {t('availableCommands', lang)}
            </Text>
            <View style={{ gap: SPACING.xs }}>
              {ALL_COMMAND_PHRASES.map((c, i) => (
                <View
                  key={`${c.en}-${i}`}
                  style={[
                    styles.cmdRow,
                    { borderColor: palette.border },
                  ]}
                >
                  <Text style={{ color: palette.text, ...TYPO.body }}>
                    {lang === 'ur' ? c.ur : c.en}
                  </Text>
                  <ChevronRight
                    color={palette.textMuted}
                    size={16}
                    strokeWidth={2}
                  />
                </View>
              ))}
            </View>
          </Card>
        ) : null}

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      {speaking ? (
        <Pressable
          onPress={stopSpeaking}
          style={[styles.speakingPill, { backgroundColor: palette.primary }]}
        >
          <Volume2 color="#fff" size={14} strokeWidth={2} />
          <Text style={{ color: '#fff', ...TYPO.micro }}>
            {lang === 'ur' ? 'بولنا بند کریں' : 'Stop speaking'}
          </Text>
        </Pressable>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  micStage: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  micRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warnRow: { flexDirection: 'row', alignItems: 'flex-start' },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  commandsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  historyTextWrap: { flex: 1 },
  dot: { width: 10, height: 10, borderRadius: 5, marginLeft: SPACING.sm },
  cmdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
  },
  speakingPill: {
    position: 'absolute',
    bottom: SPACING.lg,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    gap: SPACING.xs,
  },
});
