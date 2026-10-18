import { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Palette, RADIUS, SPACING } from '../lib/theme';

type Props = {
  palette: Palette;
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  elevated?: boolean;
  padding?: number;
};

export function Card({ palette, children, style, elevated, padding }: Props) {
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: elevated ? palette.surfaceElevated : palette.surface,
          borderColor: elevated ? palette.borderSoft : palette.border,
          padding: padding ?? SPACING.lg,
          shadowColor: palette.shadowColor,
          shadowOpacity: palette.shadowOpacity,
          shadowOffset: { width: 0, height: elevated ? 10 : 4 },
          shadowRadius: elevated ? 24 : 12,
          elevation: elevated ? 8 : 3,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
});
