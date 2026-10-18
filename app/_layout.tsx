import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { SettingsProvider, useAppSettings } from '@/hooks/useAppSettings';
import { VoiceAssistantProvider } from '@/hooks/useVoiceAssistant';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';

void SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 350, fade: true });

function ReadyNavigation() {
  const { loaded } = useAppSettings();
  useEffect(() => {
    if (loaded) void SplashScreen.hideAsync();
  }, [loaded]);
  if (!loaded) return null;

  return <VoiceAssistantProvider>
    <Stack screenOptions={{headerShown:false}}>
      <Stack.Screen name="+not-found" />
    </Stack>
    <StatusBar style="auto" />
  </VoiceAssistantProvider>;
}

export default function RootLayout() {
  useFrameworkReady();
  const [fontsLoaded, fontError] = useFonts({
    'Jakarta-Regular': PlusJakartaSans_400Regular,
    'Jakarta-Medium': PlusJakartaSans_500Medium,
    'Jakarta-Bold': PlusJakartaSans_700Bold,
    'Jakarta-ExtraBold': PlusJakartaSans_800ExtraBold,
  });
  if (!fontsLoaded && !fontError) return null;
  return <SettingsProvider><ReadyNavigation /></SettingsProvider>;
}
