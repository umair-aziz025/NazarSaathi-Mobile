import { useCallback, useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CameraView,
  useCameraPermissions,
} from 'expo-camera';
import {
  Eye,
  Camera,
  FlipHorizontal,
  ZoomIn,
  ZoomOut,
  Square,
  Play,
  Pause,
  ScanLine,
  Sparkles,
} from 'lucide-react-native';
import { useAppSettings, useLang } from '@/hooks/useAppSettings';
import { useCameraVision } from '@/hooks/useCameraVision';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { SPACING, TYPO, RADIUS, Palette } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { haptic, hapticNotify } from '@/lib/haptics';
import { DetectedObject } from '@/lib/types';
import { logUsage } from '@/lib/supabase';

export default function VisionScreen() {
  const {
    settings,
    update,
    speak,
    speaking,
    announceLocalized,
    palette,
  } = useAppSettings();
  const lang = useLang();
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedObjects, setCapturedObjects] = useState<DetectedObject[]>([]);
  const vision = useCameraVision(
    lang,
    settings.density,
    settings.narrationEnabled
  );

  useEffect(() => {
    logUsage('vision_view', lang);
  }, [lang]);

  // Narrate new stable objects when they appear.
  useEffect(() => {
    if (!cameraActive) return;
    const fresh = vision.newObjectsToAnnounce();
    if (fresh.length === 0) return;
    const labels = fresh.map((o) => vision.labelInLang(o.label));
    const phrase =
      lang === 'ur'
        ? `میں دیکھ رہا ہوں: ${labels.join('، ')}`
        : `I can see: ${labels.join(', ')}`;
    speak(phrase);
    hapticNotify(true);
  }, [vision.tick, cameraActive, lang]);

  const startCamera = useCallback(() => {
    haptic('medium');
    setCameraActive(true);
    vision.start();
    announceLocalized(
      'Camera ready. For better results, use the rear camera in good light.',
      'کیمرہ تیار ہے۔ بہتر نتائج کے لیے پچھلے کیمرے اور روشنی میں استعمال کریں۔'
    );
    logUsage('vision_start', lang);
  }, [vision, lang, announceLocalized]);

  const stopCamera = useCallback(() => {
    haptic('medium');
    setCameraActive(false);
    vision.stop();
    setCapturedObjects([]);
    logUsage('vision_stop', lang);
  }, [vision, lang]);

  const flipCamera = useCallback(() => {
    const next = settings.cameraFacing === 'back' ? 'front' : 'back';
    update({ cameraFacing: next });
    announceLocalized(
      next === 'front' ? t('cameraFlippedToFront', 'en') : t('cameraFlippedToBack', 'en'),
      next === 'front' ? t('cameraFlippedToFront', 'ur') : t('cameraFlippedToBack', 'ur')
    );
  }, [settings.cameraFacing, update, announceLocalized]);

  const zoomIn = useCallback(() => {
    const next = Math.min(3, settings.zoom + 0.5);
    update({ zoom: next });
    announceLocalized(t('zoomIncreased', 'en'), t('zoomIncreased', 'ur'));
  }, [settings.zoom, update, announceLocalized]);

  const zoomOut = useCallback(() => {
    const next = Math.max(1, settings.zoom - 0.5);
    update({ zoom: next });
    announceLocalized(t('zoomDecreased', 'en'), t('zoomDecreased', 'ur'));
  }, [settings.zoom, update, announceLocalized]);

  const toggleNarration = useCallback(() => {
    const next = !settings.narrationEnabled;
    update({ narrationEnabled: next });
    announceLocalized(
      next ? t('narrationResumed', 'en') : t('narrationPaused', 'en'),
      next ? t('narrationResumed', 'ur') : t('narrationPaused', 'ur')
    );
  }, [settings.narrationEnabled, update, announceLocalized]);

  const capture = useCallback(() => {
    haptic('heavy');
    const objs = vision.capture();
    setCapturedObjects(objs);
    const labels = objs.map((o) => vision.labelInLang(o.label));
    const phrase =
      lang === 'ur'
        ? `تصویر لی گئی۔ میں دیکھ رہا ہوں: ${labels.join('، ')}`
        : `Photo captured. I can see: ${labels.join(', ')}`;
    speak(phrase);
    logUsage('vision_capture', lang, labels.join(','));
  }, [vision, lang, speak]);

  const permissionDenied =
    permission && !permission.granted && !permission.canAskAgain;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: palette.background }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <View>
          <Text
            style={{
              color: palette.text,
              ...TYPO.title,
              fontFamily: 'Jakarta-ExtraBold',
            }}
          >
            {t('vision', lang)}
          </Text>
          <Text style={{ color: palette.textMuted, ...TYPO.caption }}>
            {settings.visionMode === 'reading'
              ? t('readingModeActive', lang)
              : t('lookModeActive', lang)}
          </Text>
        </View>
        <Pressable
          onPress={toggleNarration}
          style={({ pressed }) => [
            styles.narrationPill,
            {
              backgroundColor: settings.narrationEnabled
                ? palette.primarySoft
                : palette.surface,
              borderColor: settings.narrationEnabled
                ? palette.primary
                : palette.border,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          {settings.narrationEnabled ? (
            <Play color={palette.primary} size={14} strokeWidth={2.2} />
          ) : (
            <Pause color={palette.textMuted} size={14} strokeWidth={2.2} />
          )}
          <Text
            style={{
              color: settings.narrationEnabled
                ? palette.primary
                : palette.textSecondary,
              ...TYPO.micro,
            }}
          >
            {settings.narrationEnabled
              ? t('descriptionsOn', lang)
              : t('descriptionsOff', lang)}
          </Text>
        </Pressable>
      </View>

      <View
        style={[
          styles.cameraFrame,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        {cameraActive && permission?.granted ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing={settings.cameraFacing}
            zoom={settings.zoom}
          />
        ) : (
          <View style={styles.cameraPlaceholder}>
            <Eye color={palette.textMuted} size={56} strokeWidth={1.8} />
            <Text
              style={{
                color: palette.textMuted,
                ...TYPO.body,
                marginTop: SPACING.md,
                textAlign: 'center',
              }}
            >
              {permissionDenied
                ? t('cameraPermissionNeeded', lang)
                : t('cameraOff', lang)}
            </Text>
            {permissionDenied ? (
              <Button
                palette={palette}
                variant="ghost"
                size="md"
                onPress={requestPermission}
                style={{ marginTop: SPACING.md }}
              >
                {t('grantPermission', lang)}
              </Button>
            ) : null}
          </View>
        )}

        {cameraActive ? (
          <View style={styles.liveBadge}>
            <View
              style={[
                styles.liveDot,
                { backgroundColor: palette.error },
              ]}
            />
            <Text style={{ color: '#fff', ...TYPO.micro }}>LIVE</Text>
          </View>
        ) : null}

        {cameraActive && vision.objects.length > 0 ? (
          <View
            style={[
              styles.objectChips,
              { backgroundColor: palette.overlay },
            ]}
          >
            <Text
              style={{
                color: '#fff',
                ...TYPO.micro,
                marginBottom: 4,
              }}
            >
              {t('detected', lang)}
            </Text>
            <View style={styles.chipRow}>
              {vision.objects.slice(0, 4).map((o) => (
                <View
                  key={o.label}
                  style={[styles.chip, { backgroundColor: 'rgba(255,255,255,0.18)' }]}
                >
                  <Text style={{ color: '#fff', ...TYPO.micro }}>
                    {vision.labelInLang(o.label)} ·{' '}
                    {Math.round(o.confidence * 100)}%
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </View>

      <View style={styles.controlsRow}>
        <ControlBtn
          palette={palette}
          onPress={flipCamera}
          icon={<FlipHorizontal color={palette.text} size={20} strokeWidth={2} />}
          label={t('flipCamera', lang)}
        />
        <ControlBtn
          palette={palette}
          onPress={zoomOut}
          icon={<ZoomOut color={palette.text} size={20} strokeWidth={2} />}
          label={t('zoomOut', lang)}
          disabled={settings.zoom <= 1}
        />
        <ControlBtn
          palette={palette}
          onPress={zoomIn}
          icon={<ZoomIn color={palette.text} size={20} strokeWidth={2} />}
          label={t('zoomIn', lang)}
          disabled={settings.zoom >= 3}
        />
        <ControlBtn
          palette={palette}
          onPress={capture}
          icon={<Camera color={palette.primary} size={20} strokeWidth={2} />}
          label={t('capture', lang)}
          disabled={!cameraActive}
        />
      </View>

      <View style={styles.actionsRow}>
        {cameraActive ? (
          <Button
            palette={palette}
            variant="danger"
            size="md"
            onPress={stopCamera}
            icon={<Square color="#fff" size={16} strokeWidth={2.2} />}
            style={{ flex: 1 }}
          >
            {t('stopCamera', lang)}
          </Button>
        ) : (
          <Button
            palette={palette}
            size="md"
            onPress={() => {
              if (!permission?.granted) {
                requestPermission();
              } else {
                startCamera();
              }
            }}
            icon={<Eye color="#fff" size={18} strokeWidth={2.2} />}
            style={{ flex: 1 }}
          >
            {t('startCamera', lang)}
          </Button>
        )}
      </View>

      {capturedObjects.length > 0 ? (
        <Card palette={palette} elevated style={{ marginTop: SPACING.md }}>
          <View style={styles.sectionTitleRow}>
            <ScanLine color={palette.primary} size={18} strokeWidth={2} />
            <Text style={{ color: palette.text, ...TYPO.h3 }}>
              {t('recentObjects', lang)}
            </Text>
          </View>
          <View style={styles.objectList}>
            {capturedObjects.map((o) => (
              <View
                key={o.label}
                style={[
                  styles.objectRow,
                  { borderColor: palette.border },
                ]}
              >
                <Text
                  style={{ color: palette.text, ...TYPO.body, textTransform: 'capitalize' }}
                >
                  {vision.labelInLang(o.label)}
                </Text>
                <Text style={{ color: palette.primary, ...TYPO.label }}>
                  {Math.round(o.confidence * 100)}%
                </Text>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      <View style={{ height: SPACING.xxl }} />

      {speaking ? (
        <View
          style={[styles.speakingPill, { backgroundColor: palette.primary }]}
        >
          <Sparkles color="#fff" size={14} strokeWidth={2} />
          <Text style={{ color: '#fff', ...TYPO.micro }}>
            {lang === 'ur' ? 'بولا جا رہا ہے' : 'Speaking'}
          </Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function ControlBtn({
  palette,
  onPress,
  icon,
  label,
  disabled,
}: {
  palette: Palette;
  onPress: () => void;
  icon: React.ReactNode;
  label: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        if (disabled) return;
        haptic('light');
        onPress();
      }}
      style={({ pressed }) => [
        styles.controlBtn,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          opacity: disabled ? 0.4 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {icon}
      <Text
        style={{
          color: palette.textSecondary,
          ...TYPO.micro,
          marginTop: 4,
          textAlign: 'center',
        }}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  narrationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    gap: SPACING.xs,
  },
  cameraFrame: {
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    overflow: 'hidden',
    aspectRatio: 3 / 4,
    maxHeight: 480,
  },
  cameraPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  liveBadge: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    gap: 4,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  objectChips: {
    position: 'absolute',
    bottom: SPACING.sm,
    left: SPACING.sm,
    right: SPACING.sm,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  chip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  controlsRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  controlBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  objectList: { gap: SPACING.xs },
  objectRow: {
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
