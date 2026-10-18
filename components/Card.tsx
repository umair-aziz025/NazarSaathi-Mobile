import { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { Palette, RADIUS, SPACING } from '../lib/theme';

type Props = {
  palette: Palette; children: ReactNode; style?: StyleProp<ViewStyle>;
  elevated?: boolean; padding?: number;
};
export function Card({ palette, children, style, elevated, padding }: Props) {
  return (
    <View style={[
      styles.card,
      {
        backgroundColor: elevated ? palette.surfaceElevated : palette.surface,
        borderColor: palette.border,
        padding: padding ?? SPACING.lg,
        shadowColor: palette.shadowColor,
        shadowOpacity: elevated ? palette.shadowOpacity * 1.35 : palette.shadowOpacity,
        shadowOffset: { width: 0, height: elevated ? 12 : 5 },
        shadowRadius: elevated ? 24 : 13,
        elevation: elevated ? 5 : 2,
      },
      style,
    ]}>{children}</View>
  );
}
const styles = StyleSheet.create({ card: { borderRadius: RADIUS.lg, borderWidth: 1 } });