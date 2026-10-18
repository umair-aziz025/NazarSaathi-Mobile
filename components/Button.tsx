import { ReactNode } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Palette, RADIUS, SPACING, TYPO } from '../lib/theme';
import { haptic } from '../lib/haptics';

type Props = {
  palette: Palette;
  onPress: () => void;
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'md' | 'lg';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  icon?: ReactNode;
};

export function Button({
  palette,
  onPress,
  children,
  variant = 'primary',
  size = 'md',
  disabled,
  style,
  icon,
}: Props) {
  const bg =
    variant === 'primary'
      ? palette.primary
      : variant === 'secondary'
      ? palette.secondary
      : variant === 'danger'
      ? palette.error
      : 'transparent';
  const fg =
    variant === 'ghost'
      ? palette.text
      : variant === 'primary' || variant === 'secondary' || variant === 'danger'
      ? '#FFFFFF'
      : palette.text;
  const border = variant === 'ghost' ? palette.border : 'transparent';
  const padV = size === 'lg' ? SPACING.lg : SPACING.md;
  const padH = size === 'lg' ? SPACING.xl : SPACING.lg;
  const fontSize = size === 'lg' ? TYPO.displayCta.fontSize : TYPO.label.fontSize;

  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        haptic('light');
        onPress();
      }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: bg,
          borderColor: border,
          paddingVertical: padV,
          paddingHorizontal: padH,
          opacity: disabled ? 0.45 : pressed ? 0.88 : 1,
        },
        style,
      ]}
    >
      {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
      <Text
        style={{
          color: fg,
          fontSize,
          fontWeight: '700',
          textAlign: 'center',
        }}
      >
        {children}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
  },
  iconWrap: {
    marginRight: 2,
  },
});
