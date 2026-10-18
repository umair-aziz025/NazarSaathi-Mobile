import { useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Eye,
  Mic,
  MapPin,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Volume2,
} from 'lucide-react-native';
import { useAppSettings, useLang } from '@/hooks/useAppSettings';
import { Card } from '@/components/Card';
import { paletteFor, SPACING, TYPO, RADIUS } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { haptic } from '@/lib/haptics';
import { logUsage } from '@/lib/supabase';

export default function HomeScreen() {
  const { settings, speaking, announceLocalized, palette } = useAppSettings();
  const lang = useLang();
  const router = useRouter();

  useEffect(() => {
    logUsage('home_view', lang);
  }, [lang]);

  const tiles = [
    {
      icon: Eye,
      label: t('vision', lang),
      body:
        lang === 'ur'
          ? 'کیمرہ چلائیں اور اپنے گرد و نواح کو سمجھیں۔'
          : 'Start the camera and understand your surroundings.',
      route: '/vision' as const,
      color: palette.primary,
      bg: palette.primarySoft,
    },
    {
      icon: Mic,
      label: t('voice', lang),
      body:
        lang === 'ur'
          ? 'آواز سے احکام دیں اور جواب سنیں۔'
          : 'Give voice commands and hear responses.',
      route: '/voice' as const,
      color: palette.secondary,
      bg: palette.surfaceElevated,
    },
    {
      icon: MapPin,
      label: t('checkpoints', lang),
      body:
        lang === 'ur'
          ? 'فرضی چیک پوائنٹس کے ساتھ ساختہ راستے دیکھیں۔'
          : 'Try structured wayfinding with fictional checkpoints.',
      route: '/checkpoints' as const,
      color: palette.accent,
      bg: palette.surfaceElevated,
    },
    {
      icon: SettingsIcon,
      label: t('settings', lang),
      body:
        lang === 'ur'
          ? 'زبان، تھیم، ویژن موڈ اور بیان تبدیل کریں۔'
          : 'Change language, theme, vision mode, and narration.',
      route: '/settings' as const,
      color: palette.success,
      bg: palette.surfaceElevated,
    },
  ] as const;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: palette.background }]}
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <LinearGradient
            colors={[palette.primarySoft, 'transparent']}
            style={styles.heroGlow}
          />
          <Text
            style={{
              color: palette.primary,
              ...TYPO.label,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
            }}
          >
            {t('appName', lang)}
          </Text>
          <Text
            style={{
              color: palette.text,
              ...TYPO.hero,
              marginTop: SPACING.xs,
              fontFamily: 'Jakarta-ExtraBold',
            }}
          >
            {t('tagline', lang)}
          </Text>
          <Text
            style={{
              color: palette.textSecondary,
              ...TYPO.bodyLg,
              marginTop: SPACING.sm,
            }}
          >
            {t('onboardingBody', lang)}
          </Text>

          <Pressable
            onPress={() => {
              haptic('light');
              announceLocalized(
                'You are on the home screen. Tap Vision, Voice, Checkpoints, or Settings to begin.',
                'آپ ہوم اسکرین پر ہیں۔ شروع کرنے کے لیے ویژن، آواز، چیک پوائنٹس یا ترتیبات پر ٹیپ کریں۔'
              );
            }}
            style={({ pressed }) => [
              styles.hearBtn,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Volume2 color={palette.primary} size={18} strokeWidth={2} />
            <Text style={{ color: palette.text, ...TYPO.label }}>
              {lang === 'ur' ? 'یہاں کیا ہے؟' : "What's here?"}
            </Text>
          </Pressable>
        </View>

        <View style={styles.tilesGrid}>
          {tiles.map((tile) => (
            <Pressable
              key={tile.label}
              onPress={() => {
                haptic('light');
                router.push(tile.route);
              }}
              style={({ pressed }) => [
                styles.tile,
                {
                  backgroundColor: tile.bg,
                  borderColor: palette.border,
                  opacity: pressed ? 0.88 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.tileIcon,
                  { backgroundColor: tile.color },
                ]}
              >
                <tile.icon color="#fff" size={22} strokeWidth={2.2} />
              </View>
              <Text
                style={{
                  color: palette.text,
                  ...TYPO.h3,
                  fontFamily: 'Jakarta-Bold',
                  marginTop: SPACING.sm,
                }}
              >
                {tile.label}
              </Text>
              <Text
                style={{
                  color: palette.textSecondary,
                  ...TYPO.caption,
                  marginTop: 4,
                }}
              >
                {tile.body}
              </Text>
              <View style={styles.tileArrow}>
                <ArrowRight
                  color={palette.textMuted}
                  size={16}
                  strokeWidth={2}
                />
              </View>
            </Pressable>
          ))}
        </View>

        <Card palette={palette} elevated style={{ marginTop: SPACING.lg }}>
          <View style={styles.disclaimerRow}>
            <ShieldCheck color={palette.warning} size={18} strokeWidth={2} />
            <Text
              style={{
                color: palette.textSecondary,
                ...TYPO.caption,
                marginLeft: SPACING.sm,
                flex: 1,
              }}
            >
              {t('disclaimer', lang)}
            </Text>
          </View>
        </Card>

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
      {speaking ? (
        <View
          style={[
            styles.speakingPill,
            { backgroundColor: palette.primary },
          ]}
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

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  hero: { marginBottom: SPACING.lg },
  heroGlow: {
    position: 'absolute',
    top: -SPACING.xl,
    left: -SPACING.lg,
    right: -SPACING.lg,
    height: 260,
    borderRadius: RADIUS.xl,
    opacity: 0.8,
  },
  hearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  tilesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  tile: {
    flex: 1,
    minWidth: '46%',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
    position: 'relative',
  },
  tileIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileArrow: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
  },
  disclaimerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
