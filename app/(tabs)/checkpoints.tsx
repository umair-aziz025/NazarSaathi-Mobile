import { useCallback, useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  ActivityIndicator,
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
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCode, setActiveCode] = useState<string | null>(null);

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
    (code: string) => {
      const cp = checkpointByCode(code);
      if (!cp) return;
      const neighborNames = cp.neighbors
        .map((n) => checkpointByCode(n))
        .filter(Boolean)
        .map((n) => (lang === 'ur' ? n!.name_ur : n!.name_en));
      const phrase =
        lang === 'ur'
          ? `آپ ${cp.name_ur} پر ہیں۔ دستیاب راستے: ${neighborNames.join('، ')}۔`
          : `You are at ${cp.name_en}. Paths available: ${neighborNames.join(', ')}.`;
      speak(phrase);
      hapticNotify(true);
      logUsage('checkpoint_detected', lang, code);
    },
    [checkpointByCode, lang, speak]
  );

  const selectCheckpoint = (code: string) => {
    haptic('medium');
    setActiveCode(code);
    announceCheckpoint(code);
  };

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
