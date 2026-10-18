import { useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Settings as SettingsIcon,
  Languages,
  Sun,
  Moon,
  Eye,
  BookOpen,
  Zap,
  Gauge,
  Crosshair,
  Volume2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Mic,
  ChevronRight,
} from 'lucide-react-native';
import { useAppSettings, useLang } from '@/hooks/useAppSettings';
import { SegmentedItem } from '@/components/SegmentedItem';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { SectionHeader } from '@/components/SectionHeader';
import { SPACING, TYPO, RADIUS, LIGHT, DARK, isDark } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { haptic } from '@/lib/haptics';
import { logUsage } from '@/lib/supabase';
import { AppSettings } from '@/lib/types';

export default function SettingsScreen() {
  const {
    settings,
    update,
    reset,
    speaking,
    stopSpeaking,
    announceLocalized,
    palette,
    systemDark,
  } = useAppSettings();
  const lang = useLang();
  const dark = isDark(settings.theme, systemDark);

  useEffect(() => {
    logUsage('settings_view', lang);
  }, [lang]);

  const setLang = (language: AppSettings['language']) => {
    haptic('light');
    update({ language });
    announceLocalized(
      language === 'ur' ? t('spokenLanguageSwitched', 'en') : t('spokenLanguageSwitched', 'en'),
      t('spokenLanguageSwitched', 'ur')
    );
  };

  const setTheme = (theme: AppSettings['theme']) => {
    haptic('light');
    update({ theme });
    if (theme === 'light') {
      announceLocalized(t('themeSwitchedLight', 'en'), t('themeSwitchedLight', 'ur'));
    } else if (theme === 'dark') {
      announceLocalized(t('themeSwitchedDark', 'en'), t('themeSwitchedDark', 'ur'));
    } else {
      announceLocalized(
        t('themeSwitchedAuto', 'en'),
        t('themeSwitchedAuto', 'ur')
      );
    }
  };

  const setVisionMode = (visionMode: AppSettings['visionMode']) => {
    haptic('light');
    update({ visionMode });
    announceLocalized(
      visionMode === 'reading' ? t('readingModeActive', 'en') : t('lookModeActive', 'en'),
      visionMode === 'reading' ? t('readingModeActive', 'ur') : t('lookModeActive', 'ur')
    );
  };

  const setModelSpeed = (modelSpeed: AppSettings['modelSpeed']) => {
    haptic('light');
    update({ modelSpeed });
    announceLocalized(
      modelSpeed === 'fast' ? t('modelSwitchedFast', 'en') : t('modelSwitchedDetailed', 'en'),
      modelSpeed === 'fast' ? t('modelSwitchedFast', 'ur') : t('modelSwitchedDetailed', 'ur')
    );
  };

  const setDensity = (density: AppSettings['density']) => {
    haptic('light');
    update({ density });
    announceLocalized(
      density === 'focus'
        ? t('focusAssistOn', 'en')
        : density === 'more'
        ? t('moreDetectionsOn', 'en')
        : t('done', 'en'),
      density === 'focus'
        ? t('focusAssistOn', 'ur')
        : density === 'more'
        ? t('moreDetectionsOn', 'ur')
        : t('done', 'ur')
    );
  };

  const toggleNarration = () => {
    haptic('light');
    const next = !settings.narrationEnabled;
    update({ narrationEnabled: next });
    announceLocalized(
      next ? t('narrationResumed', 'en') : t('narrationPaused', 'en'),
      next ? t('narrationResumed', 'ur') : t('narrationPaused', 'ur')
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: palette.background }]}
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={{fontFamily:'Jakarta-Bold',fontSize:10,letterSpacing:1.9,color:palette.primary}}>04 / PERSONALIZE</Text>
        <View style={styles.headerRow}>
          <View style={{flex:1}}>
            <Text style={{color:palette.text,fontFamily:'Jakarta-ExtraBold',fontSize:29,letterSpacing:-1}}>
              {lang==='ur'?'آپ کی ترتیبات':'Make it yours.'}
            </Text>
            <Text style={{color:palette.textSecondary,fontSize:13,marginTop:6,lineHeight:21}}>
              {lang==='ur'?'اپنی پسند کا انداز اور زبان منتخب کریں۔':'Your comfort, language and preferences.'}
            </Text>
          </View>
          <View style={{width:48,height:48,borderRadius:16,alignItems:'center',justifyContent:'center',backgroundColor:palette.primarySoft}}>
            <SettingsIcon color={palette.primary} size={23} strokeWidth={2} />
          </View>
        </View>

        <Card palette={palette} elevated style={{ marginTop: SPACING.md }}>
          <SectionHeader
            palette={palette}
            title={t('language', lang)}
            icon={<Languages color={palette.primary} size={20} strokeWidth={2} />}
          />
          <View style={styles.segRow}>
            <SegmentedItem
              palette={palette}
              label={t('english', lang)}
              value="EN"
              active={settings.language === 'en'}
              onPress={() => setLang('en')}
            />
            <SegmentedItem
              palette={palette}
              label={t('urdu', lang)}
              value="اردو"
              active={settings.language === 'ur'}
              onPress={() => setLang('ur')}
            />
          </View>
        </Card>

        <Card palette={palette} elevated style={{ marginTop: SPACING.md }}>
          <SectionHeader
            palette={palette}
            title={t('theme', lang)}
            icon={
              dark ? (
                <Moon color={palette.secondary} size={20} strokeWidth={2} />
              ) : (
                <Sun color={palette.accent} size={20} strokeWidth={2} />
              )
            }
          />
          <View style={styles.segRow}>
            <SegmentedItem
              palette={palette}
              label={t('autoTheme', lang)}
              value="A"
              active={settings.theme === 'system'}
              onPress={() => setTheme('system')}
            />
            <SegmentedItem
              palette={LIGHT}
              label={t('lightTheme', lang)}
              value="☀"
              active={settings.theme === 'light'}
              onPress={() => setTheme('light')}
            />
            <SegmentedItem
              palette={DARK}
              label={t('darkTheme', lang)}
              value="☾"
              active={settings.theme === 'dark'}
              onPress={() => setTheme('dark')}
            />
          </View>
        </Card>

        <Card palette={palette} elevated style={{ marginTop: SPACING.md }}>
          <SectionHeader
            palette={palette}
            title={t('vision', lang)}
            icon={<Eye color={palette.primary} size={20} strokeWidth={2} />}
          />
          <View style={styles.segRow}>
            <SegmentedItem
              palette={palette}
              label={t('lookMode', lang)}
              value="👀"
              active={settings.visionMode === 'look'}
              onPress={() => setVisionMode('look')}
            />
            <SegmentedItem
              palette={palette}
              label={t('readingMode', lang)}
              value="📖"
              active={settings.visionMode === 'reading'}
              onPress={() => setVisionMode('reading')}
            />
          </View>

          <View style={[styles.segRow, { marginTop: SPACING.sm }]}>
            <SegmentedItem
              palette={palette}
              label={t('fastModel', lang)}
              value={lang === 'ur' ? 'تیز' : 'Fast'}
              icon={<Zap color={palette.warning} size={18} strokeWidth={2} />}
              active={settings.modelSpeed === 'fast'}
              onPress={() => setModelSpeed('fast')}
            />
            <SegmentedItem
              palette={palette}
              label={t('detailedModel', lang)}
              value={lang === 'ur' ? 'بہتر' : 'Detailed'}
              icon={<Gauge color={palette.secondary} size={18} strokeWidth={2} />}
              active={settings.modelSpeed === 'detailed'}
              onPress={() => setModelSpeed('detailed')}
            />
          </View>

          <View style={[styles.segRow, { marginTop: SPACING.sm }]}>
            <SegmentedItem
              palette={palette}
              label={lang === 'ur' ? 'معیاری' : 'Standard'}
              value={lang === 'ur' ? 'عمومی' : 'Normal'}
              active={settings.density === 'standard'}
              onPress={() => setDensity('standard')}
            />
            <SegmentedItem
              palette={palette}
              label={t('moreDetections', lang)}
              value="+"
              icon={<Eye color={palette.primary} size={16} strokeWidth={2} />}
              active={settings.density === 'more'}
              onPress={() => setDensity('more')}
            />
            <SegmentedItem
              palette={palette}
              label={t('focusAssist', lang)}
              value="◎"
              icon={<Crosshair color={palette.accent} size={16} strokeWidth={2} />}
              active={settings.density === 'focus'}
              onPress={() => setDensity('focus')}
            />
          </View>
        </Card>

        <Card palette={palette} elevated style={{ marginTop: SPACING.md }}>
          <SectionHeader
            palette={palette}
            title={lang === 'ur' ? 'بیان' : 'Narration'}
            icon={<Volume2 color={palette.primary} size={20} strokeWidth={2} />}
          />
          <Pressable
            onPress={toggleNarration}
            style={({ pressed }) => [
              styles.toggleRow,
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
            <View style={styles.toggleTextWrap}>
              <Text
                style={{
                  color: settings.narrationEnabled
                    ? palette.primary
                    : palette.text,
                  ...TYPO.h3,
                }}
              >
                {settings.narrationEnabled
                  ? t('descriptionsOn', lang)
                  : t('descriptionsOff', lang)}
              </Text>
              <Text style={{ color: palette.textMuted, ...TYPO.caption }}>
                {lang === 'ur'
                  ? 'مسلسل منظر کا بیان'
                  : 'Continuous scene narration'}
              </Text>
            </View>
            <View
              style={[
                styles.switch,
                {
                  backgroundColor: settings.narrationEnabled
                    ? palette.primary
                    : palette.border,
                },
              ]}
            >
              <View
                style={[
                  styles.switchKnob,
                  {
                    transform: [
                      { translateX: settings.narrationEnabled ? 20 : 0 },
                    ],
                  },
                ]}
              />
            </View>
          </Pressable>
        </Card>

        <Card palette={palette} elevated style={{ marginTop: SPACING.md }}>
          <SectionHeader
            palette={palette}
            title={t('builtWithResponsibility', lang)}
            icon={<ShieldCheck color={palette.warning} size={20} strokeWidth={2} />}
          />
          <Text style={{ color: palette.textSecondary, ...TYPO.body }}>
            {t('disclaimer', lang)}
          </Text>
        </Card>

        <Button
          palette={palette}
          variant="ghost"
          size="md"
          onPress={() => {
            haptic('medium');
            reset();
            announceLocalized(
              'Settings reset to defaults.',
              'ترتیبات ڈیفالٹ پر ری سیٹ کر دی گئیں۔'
            );
          }}
          icon={<RotateCcw color={palette.text} size={16} strokeWidth={2} />}
          style={{ marginTop: SPACING.lg }}
        >
          {t('resetSettings', lang)}
        </Button>

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      {speaking ? (
        <Pressable
          onPress={stopSpeaking}
          style={[styles.speakingPill, { backgroundColor: palette.primary }]}
        >
          <Mic color="#fff" size={14} strokeWidth={2} />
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
  scroll: { paddingHorizontal: 18, paddingTop: 15, paddingBottom: 135, maxWidth: 740, width: '100%', alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginTop: 7, marginBottom: 14, gap: 12 },
  segRow: { flexDirection: 'row', gap: SPACING.sm },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  toggleTextWrap: { flex: 1 },
  switch: {
    width: 44,
    height: 26,
    borderRadius: 13,
    padding: 3,
    justifyContent: 'center',
  },
  switchKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#fff',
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
