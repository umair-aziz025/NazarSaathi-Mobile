import { useCallback, useEffect, useRef, useState } from 'react';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { parseCheckpointScan } from '@/lib/checkpointScan';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  MapPin,
  Navigation,
  Building2,
  BookOpen,
  HelpCircle,
  Cpu,
  DoorOpen,
  Sparkles,
  Volume2,
  QrCode,
  AlertTriangle,
} from 'lucide-react-native';
import { useAppSettings, useLang } from '@/hooks/useAppSettings';
import { Card } from '@/components/Card';
import { SPACING, TYPO, RADIUS } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { haptic, hapticNotify } from '@/lib/haptics';
import { Checkpoint, fetchCheckpoints, logUsage } from '@/lib/supabase';

const ICONS: Record<string, typeof MapPin> = {
  gate: DoorOpen,
  lobby: Building2,
  library: BookOpen,
  helpdesk: HelpCircle,
  lab: Cpu,
};

export default function CheckpointsScreen() {
  const { settings, speak, speaking, announceLocalized, palette } =
    useAppSettings();
  const lang = useLang();
  const focused = useIsFocused();
  const params = useLocalSearchParams<{scan?: string}>();
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCode, setActiveCode] = useState<string | null>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanNotice, setScanNotice] = useState<string | null>(null);
  const lastScanAt = useRef(0);
  const incomingScan = useRef('');

  useEffect(() => {
    logUsage('checkpoints_view', lang);
    (async () => {
      const data = await fetchCheckpoints();
      setCheckpoints(data);
      setLoading(false);
    })();
  }, [lang]);

  const checkpointByCode = useCallback(
    (code: string) => checkpoints.find((c) => c.code === code),
    [checkpoints]
  );

  const announceCheckpoint = useCallback(
    (code: string, source: 'manual' | 'qr' = 'manual') => {
      const cp = checkpointByCode(code);
      if (!cp) return;
      const neighborNames = cp.neighbors
        .map((n) => checkpointByCode(n))
        .filter(Boolean)
        .map((n) => (lang === 'ur' ? n!.name_ur : n!.name_en));
      const phrase = source === 'qr'
        ? (lang === 'ur'
            ? `کیو آر کوڈ اس نمائشی چیک پوائنٹ سے ملا: ${cp.name_ur}۔ یہ آپ کے حقیقی مقام کی تصدیق نہیں کرتا۔`
            : `QR code matches demo checkpoint ${cp.name_en}. Your actual location is not verified.`)
        : (lang === 'ur'
            ? `منتخب کردہ نمائشی چیک پوائنٹ: ${cp.name_ur}۔ دکھائے گئے ملحقہ مقامات: ${neighborNames.join('، ')}۔`
            : `Selected demo checkpoint: ${cp.name_en}. Listed adjacent checkpoints: ${neighborNames.join(', ')}.`);
      speak(phrase);
      hapticNotify(true);
      logUsage('checkpoint_detected', lang, code);
    },
    [checkpointByCode, lang, speak]
  );

  const selectCheckpoint = (code: string, source: 'manual' | 'qr' = 'manual') => {
    haptic('medium');
    setActiveCode(code);
    announceCheckpoint(code, source);
  };

  const toggleScanner = async () => {
    if (scannerOpen) {
      setScannerOpen(false);
      return;
    }
    try {
      const permission = cameraPermission?.granted
        ? cameraPermission
        : await requestCameraPermission();
      if (!permission.granted) {
        setScanNotice(lang === 'ur'
          ? 'کیمرے کی اجازت درکار ہے۔'
          : 'Camera permission is required to scan QR codes.');
        return;
      }
      setScanNotice(null);
      lastScanAt.current = 0;
      setScannerOpen(true);
    } catch {
      setScanNotice(lang === 'ur'
        ? 'کیمرہ نہیں کھل سکا۔'
        : 'Camera could not be opened.');
    }
  };

  const handleBarcodeScanned = (event: BarcodeScanningResult) => {
    if (!scannerOpen || Date.now() - lastScanAt.current < 2000) return;
    lastScanAt.current = Date.now();
    setScannerOpen(false);
    const result = parseCheckpointScan(event.data);
    // Only a code registered in this app can select a checkpoint.
    // A scanned URL or arbitrary barcode is never opened or used as location proof.
    const match = result.code
      ? checkpoints.find(cp => cp.code.toLowerCase() === result.code.toLowerCase())
      : undefined;
    if (match) {
      setScanNotice(lang === 'ur'
        ? `یہ نمائشی چیک پوائنٹ ہے: ${match.name_ur}۔ مقام کی تصدیق نہیں ہوئی۔`
        : `Demo checkpoint: ${match.name_en}. Physical location unverified.`);
      selectCheckpoint(match.code, 'qr');
      logUsage('checkpoint_qr_match', lang);
    } else {
      setScanNotice(lang === 'ur'
        ? `کوڈ پڑھ لیا گیا: ${result.preview}۔ یہ رجسٹرڈ چیک پوائنٹ نہیں ہے۔`
        : `Scanned: ${result.preview}. Not a registered checkpoint.`);
      speak(lang === 'ur'
        ? `کوڈ پڑھ لیا گیا۔ یہ رجسٹرڈ چیک پوائنٹ نہیں ہے۔ ${result.preview}`
        : `Code scanned. Not a registered checkpoint. ${result.preview}`);
      logUsage('checkpoint_qr_unmatched', lang);
    }
  };

  useEffect(() => {
    if (!focused) setScannerOpen(false);
  }, [focused]);
  useEffect(() => {
    const token = typeof params.scan === 'string' ? params.scan : '';
    if (!focused || !token || incomingScan.current === token) return;
    incomingScan.current = token;
    if(token.startsWith('close-')){setScannerOpen(false);return;}
    if(!scannerOpen)void toggleScanner();
  }, [focused, params.scan]);

  const active = activeCode ? checkpointByCode(activeCode) : null;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: palette.background }]}
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={{fontFamily:'Jakarta-Bold',fontSize:10,letterSpacing:1.9,color:palette.primary}}>03 / PLACES</Text>
        <View style={styles.headerRow}>
          <View style={{flex:1}}>
            <Text style={{color:palette.text,fontFamily:'Jakarta-ExtraBold',fontSize:29,letterSpacing:-1}}>
              {t('checkpointsTitle', lang)}
            </Text>
          </View>
          <View style={{width:48,height:48,borderRadius:16,alignItems:'center',justifyContent:'center',backgroundColor:palette.primarySoft}}>
            <MapPin color={palette.primary} size={23} strokeWidth={2}/>
          </View>
        </View>
        <Text
          style={{
            color: palette.textSecondary,
            ...TYPO.body,
            marginTop: SPACING.xs,
          }}
        >
          {t('checkpointsBody', lang)}
        </Text>

        <View
          style={[
            styles.scanHint,
            {
              backgroundColor: palette.primarySoft,
              borderColor: palette.primary,
            },
          ]}
        >
          <QrCode color={palette.primary} size={20} strokeWidth={2} />
          <Text
            style={{
              color: palette.text,
              ...TYPO.body,
              marginLeft: SPACING.sm,
              flex: 1,
            }}
          >
            {lang === 'ur'
              ? 'ہر چیک پوائنٹ پر ٹیپ کرکے اس کا اعلان سنیں۔'
              : 'Tap any checkpoint to hear its announcement.'}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={scannerOpen
            ? (lang === 'ur' ? 'اسکینر بند کریں' : 'Close QR scanner')
            : (lang === 'ur' ? 'کیو آر یا بارکوڈ اسکین کریں' : 'Scan QR code or barcode')}
          onPress={() => { void toggleScanner(); }}
          style={({ pressed }) => [
            styles.scanButton,
            {
              backgroundColor: palette.primary,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <QrCode size={22} color="#FFFFFF" />
          <Text style={styles.scanButtonLabel}>
            {scannerOpen
              ? (lang === 'ur' ? 'اسکینر بند کریں' : 'Close scanner')
              : (lang === 'ur' ? 'کیو آر / بارکوڈ اسکین کریں' : 'Scan QR / barcode')}
          </Text>
        </Pressable>
        {scanNotice ? (
          <Text accessibilityRole="text"
            style={{ color: palette.textSecondary, marginTop: SPACING.sm, fontSize: 14, lineHeight: 22 }}>
            {scanNotice}
          </Text>
        ) : null}
        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator color={palette.primary} size="large" />
          </View>
        ) : (
          <View style={styles.grid}>
            {checkpoints.map((cp) => {
              const Icon = ICONS[cp.code] ?? MapPin;
              const isActive = activeCode === cp.code;
              return (
                <Pressable
                  key={cp.code}
                  onPress={() => selectCheckpoint(cp.code)}
                  style={({ pressed }) => [
                    styles.cpCard,
                    {
                      backgroundColor: isActive
                        ? palette.primarySoft
                        : palette.surface,
                      borderColor: isActive ? palette.primary : palette.border,
                      opacity: pressed ? 0.88 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.cpIcon,
                      { backgroundColor: isActive ? palette.primary : palette.surfaceElevated },
                    ]}
                  >
                    <Icon
                      color={isActive ? '#fff' : palette.primary}
                      size={22}
                      strokeWidth={2.2}
                    />
                  </View>
                  <Text
                    style={{
                      color: palette.text,
                      ...TYPO.h3,
                      fontFamily: 'Jakarta-Bold',
                      marginTop: SPACING.sm,
                    }}
                  >
                    {lang === 'ur' ? cp.name_ur : cp.name_en}
                  </Text>
                  <Text
                    style={{
                      color: palette.textSecondary,
                      ...TYPO.caption,
                      marginTop: 2,
                    }}
                  >
                    {lang === 'ur' ? cp.description_ur : cp.description_en}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {active ? (
          <Card palette={palette} elevated style={{ marginTop: SPACING.lg }}>
            <View style={styles.youAreAtRow}>
              <Navigation color={palette.primary} size={20} strokeWidth={2} />
              <Text style={{ color: palette.textMuted, ...TYPO.label }}>
                {t('youAreAt', lang)}
              </Text>
            </View>
            <Text
              style={{
                color: palette.text,
                ...TYPO.title,
                fontFamily: 'Jakarta-Bold',
                marginTop: 2,
              }}
            >
              {lang === 'ur' ? active.name_ur : active.name_en}
            </Text>
            <Text
              style={{
                color: palette.textSecondary,
                ...TYPO.body,
                marginTop: SPACING.xs,
              }}
            >
              {lang === 'ur' ? active.description_ur : active.description_en}
            </Text>

            <Text
              style={{
                color: palette.textMuted,
                ...TYPO.label,
                marginTop: SPACING.md,
                marginBottom: SPACING.xs,
              }}
            >
              {t('pathsAvailable', lang)}
            </Text>
            <View style={styles.neighborRow}>
              {active.neighbors.map((n) => {
                const nb = checkpointByCode(n);
                if (!nb) return null;
                return (
                  <Pressable
                    key={n}
                    onPress={() => selectCheckpoint(n)}
                    style={({ pressed }) => [
                      styles.neighborChip,
                      {
                        backgroundColor: palette.background,
                        borderColor: palette.border,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <Text style={{ color: palette.primary, ...TYPO.label }}>
                      {lang === 'ur' ? nb.name_ur : nb.name_en}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={() => announceCheckpoint(active.code)}
              style={({ pressed }) => [
                styles.repeatBtn,
                {
                  backgroundColor: palette.primary,
                  opacity: pressed ? 0.88 : 1,
                },
              ]}
            >
              <Volume2 color="#fff" size={16} strokeWidth={2.2} />
              <Text style={{ color: '#fff', ...TYPO.label }}>
                {lang === 'ur' ? 'دہرائیں' : 'Repeat'}
              </Text>
            </Pressable>
          </Card>
        ) : null}

        <View
          style={[
            styles.disclaimerBox,
            {
              backgroundColor: palette.surface,
              borderColor: palette.warning,
            },
          ]}
        >
          <AlertTriangle color={palette.warning} size={18} strokeWidth={2} />
          <Text
            style={{
              color: palette.textSecondary,
              ...TYPO.caption,
              marginLeft: SPACING.sm,
              flex: 1,
            }}
          >
            {lang === 'ur'
              ? 'یہ فرضی چیک پوائنٹس ہیں، حقیقی نقشے نہیں۔'
              : 'These are fictional checkpoints, not real mapped routes.'}
          </Text>
        </View>

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      <Modal
        visible={scannerOpen && !!cameraPermission?.granted}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setScannerOpen(false)}
        statusBarTranslucent
      >
        <View style={styles.scannerModal}>
          {scannerOpen && cameraPermission?.granted ? (
            <CameraView
              style={StyleSheet.absoluteFillObject}
              facing="back"
              onCameraReady={() => setScanNotice(null)}
              onMountError={e => setScanNotice(e.message)}
              onBarcodeScanned={handleBarcodeScanned}
              barcodeScannerSettings={{ barcodeTypes: ['qr', 'code128', 'ean13'] }}
            />
          ) : null}
          <SafeAreaView style={styles.scannerOverlay} pointerEvents="box-none">
            <Text accessibilityRole="header" style={styles.scannerHeading}>
              {lang === 'ur' ? 'کیو آر / بارکوڈ اسکینر' : 'QR / barcode scanner'}
            </Text>
            <View style={styles.scannerFooter}>
              <Text style={styles.scannerMessageText}>
                {lang === 'ur'
                  ? 'کوڈ کیمرے کے سامنے رکھیں۔ یہ حقیقی مقام ثابت نہیں کرتا۔'
                  : 'Point your camera at a code. A QR tag does not verify your location.'}
              </Text>
              {scanNotice ? <Text style={{color:'#FFFFFF',marginTop:9}}>{scanNotice}</Text> : null}
              <Pressable accessibilityRole="button"
                accessibilityLabel={lang === 'ur' ? 'اسکینر بند کریں' : 'Close scanner'}
                onPress={() => setScannerOpen(false)} style={styles.scannerClose}>
                <Text style={{color:'#FFFFFF',fontFamily:'Jakarta-Bold',fontSize:17}}>
                  {lang === 'ur' ? 'بند کریں' : 'Close scanner'}
                </Text>
              </Pressable>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
      {speaking ? (
        <View
          style={[styles.speakingPill, { backgroundColor: palette.primary }]}
        >
          <Sparkles color="#fff" size={14} strokeWidth={2} />
          <Text style={{ color: '#fff', ...TYPO.micro }}>
            {lang === 'ur' ? 'بتایا جا رہا ہے' : 'Announcing'}
          </Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingTop: 15, paddingBottom: 135, maxWidth: 740, width: '100%', alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  scanHint: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    borderRadius: RADIUS.md,
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  scanButtonLabel: {
    fontFamily: 'Jakarta-Bold',
    color: '#FFFFFF',
    fontSize: 15,
  },
  scannerModal: {flex:1,backgroundColor:'#071923'},
  scannerOverlay: {flex:1,justifyContent:'space-between',paddingHorizontal:16,paddingTop:26,paddingBottom:20},
  scannerHeading: {color:'#FFFFFF',fontSize:22,fontFamily:'Jakarta-ExtraBold',textAlign:'center',backgroundColor:'rgba(3,25,31,.79)',padding:15,borderRadius:14},
  scannerFooter: {backgroundColor:'rgba(3,25,31,.79)',padding:14,borderRadius:16},
  scannerClose: {backgroundColor:'#087566',padding:17,borderRadius:13,alignItems:'center',marginTop:12},
  scannerFrame: {
    height: 300,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginTop: SPACING.md,
    borderWidth: 2,
    backgroundColor: '#0A202C',
  },
  scannerMessage: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    bottom: SPACING.md,
    backgroundColor: 'rgba(6,28,35,0.83)',
    padding: SPACING.md,
    borderRadius: RADIUS.sm,
  },
  scannerMessageText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
  },
  loadingWrap: { paddingVertical: SPACING.xxl, alignItems: 'center' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  cpCard: {
    flex: 1,
    minWidth: '46%',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
  },
  cpIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  youAreAtRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  neighborRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  neighborChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  repeatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
  },
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
    marginTop: SPACING.lg,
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
