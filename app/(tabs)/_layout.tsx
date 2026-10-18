import { Redirect, Tabs } from 'expo-router';
import {
  Home,
  Eye,
  Mic,
  MapPin,
  Settings as SettingsIcon,
} from 'lucide-react-native';
import { useAppSettings } from '@/hooks/useAppSettings';
import { SPACING } from '@/lib/theme';
import { useLang } from '@/hooks/useAppSettings';
import { t } from '@/lib/i18n';

export default function TabLayout() {
  const { settings, loaded, palette } = useAppSettings();
  const lang = useLang();

  if (!loaded) return null;
  if (!settings.onboarded) {
    return <Redirect href="/onboarding" />;
  }

  const tabs = [
    { name: 'index', title: t('home', lang), icon: Home },
    { name: 'vision', title: t('vision', lang), icon: Eye },
    { name: 'voice', title: t('voice', lang), icon: Mic },
    { name: 'checkpoints', title: t('checkpoints', lang), icon: MapPin },
    { name: 'settings', title: t('settings', lang), icon: SettingsIcon },
  ] as const;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
          borderTopWidth: 1,
          height: 64,
          paddingHorizontal: SPACING.sm,
        },
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginBottom: 6,
        },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ size, color }) => (
              <tab.icon size={size} color={color} strokeWidth={2} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
