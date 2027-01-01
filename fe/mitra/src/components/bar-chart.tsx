import { StyleSheet, Text, View } from 'react-native';

import { rupiah } from '@/lib/format';
import { colors, fonts } from '@/theme';

type Bar = { label: string; value: number; /** Dibaca pembaca layar jika labelnya disingkat. */ name?: string };

/** Diagram batang rupiah. Batang terakhir, yaitu periode sekarang, ditonjolkan. */
export function BarChart({ bars, height = 72 }: { bars: Bar[]; height?: number }) {
  const highest = Math.max(1, ...bars.map((b) => b.value));
  return (
    <View accessible accessibilityLabel={bars.map((b) => `${b.name ?? b.label} ${rupiah(b.value)}`).join(', ')} style={styles.chart}>
      {bars.map((b, n) => {
        const last = n === bars.length - 1;
        return (
          <View key={n} style={styles.column}>
            <View style={[styles.bar, { height: Math.max(4, (b.value / highest) * height) }, last && styles.barLast]} />
            <Text style={[styles.label, last && styles.labelLast]}>{b.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 7, marginTop: 12 },
  column: { flex: 1, alignItems: 'center', gap: 4 },
  bar: { alignSelf: 'stretch', borderTopLeftRadius: 8, borderTopRightRadius: 8, borderBottomLeftRadius: 2, borderBottomRightRadius: 2, backgroundColor: colors.bar },
  barLast: { backgroundColor: colors.clay },
  label: { fontFamily: fonts.semibold, fontSize: 12, color: colors.muted },
  labelLast: { fontFamily: fonts.bold, color: colors.text },
});
