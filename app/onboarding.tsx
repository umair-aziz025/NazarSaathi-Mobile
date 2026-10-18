import { useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Platform,
  Linking,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Eye,
  Mic,
  ShieldCheck,
  ArrowRight,
  Languages,
  Sparkles,
} from 'lucide-react-native';
import { useAppSettings, useLang } from '@/hooks/useAppSettings';
import { Button } from '@/components/Button';
import { SPACING, TYPO, RADIUS, Palette } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { logUsage } from '@/lib/supabase';

export default function OnboardingScreen() {
  const { settings, update, speak, palette } = useAppSettings();
  const lang = useLang();
  const router = useRouter();

  const toggleLang = () => {
    const next = lang === 'ur' ? 'en' : 'ur';
    update({ language: next });
  };

  const finish = () => {
    update({ onboarded: true });
    logUsage('onboarding_complete', lang);
    speak(
      lang === 'ur'
        ? 'آپ تیار ہیں۔ شروع کرنے کے لیے ویژن یا آواز پر ٹیپ کریں۔'
        : 'You are all set. Tap Vision or Voice to begin.'
    );
    router.replace('/(tabs)');
  };

  useEffect(() => {
    logUsage('onboarding_view', lang);
  }, [lang]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: palette.background }]}
      edges={['top', 'bottom']}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View
            style={[
              styles.logoBadge,
              { backgroundColor: palette.primarySoft },
            ]}
          >
            <Image
              source={require('../assets/images/splash-logo.png')}
              style={{ width: 52, height: 52, borderRadius: 26 }}
              resizeMode="contain"
            />
          </View>
          <Text
            style={{
              color: palette.text,
              ...TYPO.hero,
              marginTop: SPACING.md,
              fontFamily: 'Jakarta-ExtraBold',
            }}
          >
            {t('appName', lang)}
          </Text>
          <Text
            style={{
              color: palette.primary,
              ...TYPO.bodyLg,
              marginTop: 4,
              fontStyle: 'italic',
            }}
          >
            {t('tagline', lang)}
          </Text>
        </View>

        <View
          style={[
            styles.langSwitch,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          <Languages color={palette.textSecondary} size={20} strokeWidth={2} />
          <Text style={{ color: palette.textSecondary, ...TYPO.body }}>
            {lang === 'ur' ? t('urdu', lang) : t('english', lang)}
          </Text>
          <Button
            palette={palette}
            variant="ghost"
            size="md"
            onPress={toggleLang}
            style={{ marginLeft: 'auto', paddingHorizontal: SPACING.md }}
          >
            {lang === 'ur' ? 'English' : 'اردو'}
          </Button>
        </View>

        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          <Text
            style={{
              color: palette.text,
              ...TYPO.title,
              fontFamily: 'Jakarta-Bold',
            }}
          >
            {t('onboardingTitle', lang)}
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
        </View>

        <FeatureRow
          palette={palette}
          icon={<Eye color={palette.primary} size={22} strokeWidth={2} />}
          title={lang === 'ur' ? 'لائیو کیمرہ ویژن' : 'Live camera vision'}
          body={
            lang === 'ur'
              ? 'کیمرہ مسلسل منظر کو سمجھتا ہے اور نئی چیزیں بتاتا ہے۔'
              : 'The camera continuously understands the scene and announces new objects.'
          }
        />
        <FeatureRow
          palette={palette}
          icon={<Mic color={palette.secondary} size={22} strokeWidth={2} />}
          title={lang === 'ur' ? 'دو زبانی آواز' : 'Bilingual voice'}
          body={
            lang === 'ur'
              ? 'اردو اور انگریزی دونوں میں بولیں اور سنیں۔'
              : 'Speak and hear in both Urdu and English.'
          }
        />
        <FeatureRow
          palette={palette}
          icon={
            <ShieldCheck color={palette.success} size={22} strokeWidth={2} />
          }
          title={lang === 'ur' ? 'پرائیویسی فرسٹ' : 'Privacy first'}
          body={
            lang === 'ur'
              ? 'ایک ٹیپ کے بغیر مائیکروفون کبھی نہیں چلتا۔'
              : 'The microphone never activates without a tap.'
          }
        />

        <View
          style={[
            styles.notice,
            {
              backgroundColor: palette.primarySoft,
              borderColor: palette.primary,
            },
          ]}
        >
          <Sparkles color={palette.primary} size={18} strokeWidth={2} />
          <Text
            style={{
              color: palette.text,
              ...TYPO.body,
              marginLeft: SPACING.sm,
              flex: 1,
            }}
          >
            {t('onboardingPermission', lang)}
          </Text>
        </View>

        <View
          style={[
            styles.notice,
            {
              backgroundColor: palette.surface,
              borderColor: palette.warning,
            },
          ]}
        >
          <ShieldCheck color={palette.warning} size={18} strokeWidth={2} />
          <Text
            style={{
              color: palette.textSecondary,
              ...TYPO.body,
              marginLeft: SPACING.sm,
              flex: 1,
            }}
          >
            {t('onboardingSafety', lang)}
          </Text>
        </View>

        <View style={{ height: SPACING.lg }} />

        <Button
          palette={palette}
          size="lg"
          onPress={finish}
          icon={<ArrowRight color="#fff" size={22} strokeWidth={2.2} />}
        >
          {t('getStarted', lang)}
        </Button>

        <Text
          style={{
            color: palette.textMuted,
            ...TYPO.caption,
            textAlign: 'center',
            marginTop: SPACING.md,
          }}
        >
          {t('disclaimer', lang)}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function FeatureRow({
  palette,
  icon,
  title,
  body,
}: {
  palette: Palette;
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <View
      style={[
        styles.featureRow,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <View
        style={[
          styles.featureIcon,
          { backgroundColor: palette.background },
        ]}
      >
        {icon}
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{ color: palette.text, ...TYPO.h3, fontFamily: 'Jakarta-Bold' }}
        >
          {title}
        </Text>
        <Text
          style={{
            color: palette.textSecondary,
            ...TYPO.caption,
            marginTop: 2,
          }}
        >
          {body}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
    gap: SPACING.md,
  },
  header: { alignItems: 'center', marginTop: SPACING.lg, marginBottom: SPACING.sm },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    gap: SPACING.sm,
  },
  heroCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.lg,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
  },
});
