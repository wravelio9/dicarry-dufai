import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import { Icon } from './icon';

/** Halaman yang desainnya belum ada. */
export function Soon({ title, icon }: { title: string; icon: ComponentProps<typeof Icon>['name'] }) {
  return (
    <View style={styles.page}>
      <View style={styles.icon}><Icon name={icon} size={26} color={colors.green} /></View>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      <Text style={styles.text}>{strings.featureSoon}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 24, backgroundColor: colors.page },
  icon: { width: 64, height: 64, marginBottom: 8, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft },
  title: { fontFamily: fonts.title, fontSize: 20, lineHeight: 26, color: colors.text },
  text: { textAlign: 'center', fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.muted },
});
