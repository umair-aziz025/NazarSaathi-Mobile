import { StyleSheet, Text, View } from 'react-native';
import { Palette, RADIUS, SPACING, TYPO } from '../lib/theme';
import { ReactNode } from 'react';

type Props = {
  palette: Palette;
  title?: string;
  children?: ReactNode;
  icon?: ReactNode;
  right?: ReactNode;
};

export function SectionHeader({ palette, title, children, icon, right }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.titleRow}>
        {icon ? (
          <View style={{ marginRight: SPACING.sm }}>{icon}</View>
        ) : null}
        {title ? (
          <Text style={{ color: palette.text, ...TYPO.h2 }}>{title}</Text>
        ) : null}
      </View>
      {children}
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
});
