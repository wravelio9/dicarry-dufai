import { StyleSheet, Text, View } from 'react-native';

import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

export function ComingSoon({ title }: { title: string }) {
  return (
    <View style={styles.screen}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      <Text style={styles.text}>{strings.comingSoon}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, backgroundColor: colors.page },
  title: { fontFamily: fonts.title, fontSize: 24, color: colors.text },
  text: { fontFamily: fonts.regular, fontSize: 16, color: colors.muted },
});
