import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Palette, RADIUS, SPACING, TYPO } from '../lib/theme';
import { haptic } from '../lib/haptics';
import { ReactNode } from 'react';

type Props = {
  palette: Palette;
  label: string;
  value: string;
  active?: boolean;
  onPress: () => void;
  icon?: ReactNode;
  description?: string;
};

export function SegmentedItem({
  palette,
  label,
  value,
  active,
  onPress,
  icon,
  description,
}: Props) {
  return (
    <Pressable
      onPress={() => {
        haptic('light');
        onPress();
      }}
      style={({ pressed }) => [
        styles.item,
        {
          backgroundColor: active ? palette.primarySoft : 'transparent',
          borderColor: active ? palette.primary : palette.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {icon ? (
        <View style={{ marginBottom: SPACING.xs }}>{icon}</View>
      ) : null}
      <Text
        style={{
          color: active ? palette.primary : palette.text,
          ...TYPO.label,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          color: palette.textSecondary,
          ...TYPO.caption,
          marginTop: 2,
        }}
      >
        {value}
      </Text>
      {description ? (
        <Text
          style={{
            color: palette.textMuted,
            ...TYPO.micro,
            marginTop: SPACING.xs,
          }}
        >
          {description}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    flex: 1,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
});
