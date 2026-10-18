import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export function haptic(
  style: 'light' | 'medium' | 'heavy' = 'medium'
): void {
  if (Platform.OS === 'web') return;
  try {
    const kind =
      style === 'light'
        ? Haptics.ImpactFeedbackStyle.Light
        : style === 'heavy'
        ? Haptics.ImpactFeedbackStyle.Heavy
        : Haptics.ImpactFeedbackStyle.Medium;
    Haptics.impactAsync(kind);
  } catch {
    // ignore
  }
}

export function hapticNotify(success: boolean): void {
  if (Platform.OS === 'web') return;
  try {
    Haptics.notificationAsync(
      success
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error
    );
  } catch {
    // ignore
  }
}
