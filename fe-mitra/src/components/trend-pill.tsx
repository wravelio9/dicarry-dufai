import { StyleSheet, Text, View } from 'react-native';

import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import { Icon } from './icon';

/** Persen perubahan laba, atau null jika pembandingnya nol atau rugi sehingga persen tidak punya arti. */
export const changeOf = (now: number, before: number) => (before > 0 ? Math.round(((now - before) / before) * 100) : null);

export function TrendPill({ change, label }: { change: number; label?: (text: string) => string }) {
  const text = change > 0 ? strings.up(change) : change < 0 ? strings.down(-change) : strings.same;
  return (
    <View accessible accessibilityLabel={label?.(text) ?? text} style={[styles.pill, change < 0 && styles.down]}>
      {change !== 0 && <Icon name={change > 0 ? 'trending-up' : 'trending-down'} size={14} color={colors.card} />}
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

export function BestPill({ text }: { text: string }) {
  return (
    <View style={styles.pill}>
      <Icon name="trending-up" size={14} color={colors.card} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, backgroundColor: colors.greenDark },
  down: { backgroundColor: colors.danger },
  text: { fontFamily: fonts.bold, fontSize: 13, color: colors.card },
});
