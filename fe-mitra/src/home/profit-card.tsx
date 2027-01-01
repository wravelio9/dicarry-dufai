import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { rupiah } from '@/lib/format';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import type { Home } from './api';

const BAR_MAX = 72;
const weekday = (day: string) => strings.weekdays[new Date(`${day}T00:00:00Z`).getUTCDay()];

type Props = { home: Home; busy: boolean; onToggle: () => void };

export function ProfitCard({ home: { merchant, days }, busy, onToggle }: Props) {
  const today = days[days.length - 1];
  const yesterday = days[days.length - 2];
  // Tanpa untung kemarin, persentase tidak punya arti.
  const change = yesterday.profit > 0
    ? Math.round(((today.profit - yesterday.profit) / yesterday.profit) * 100)
    : null;
  const changeText = change === null ? '' : change > 0 ? strings.up(change) : change < 0 ? strings.down(-change) : strings.same;
  const highest = Math.max(1, ...days.map((d) => d.profit));
  const open = merchant.is_open;

  return (
    <View style={styles.card}>
      <Text style={styles.label}>{strings.profitToday}{today.cogs_complete ? '' : strings.estimate}</Text>
      <View style={styles.amountRow}>
        <Text style={styles.amount}>{rupiah(today.profit)}</Text>
        {change !== null && (
          <View accessible accessibilityLabel={strings.vsYesterday(changeText)} style={[styles.pill, change < 0 && styles.pillDown]}>
            {change !== 0 && <Icon name={change > 0 ? 'trending-up' : 'trending-down'} size={14} color={colors.card} />}
            <Text style={styles.pillText}>{changeText}</Text>
          </View>
        )}
      </View>
      <Text style={styles.label}>{strings.revenue(rupiah(today.revenue))}</Text>

      <View
        accessible
        accessibilityLabel={days.map((d) => `${weekday(d.day)} ${rupiah(d.profit)}`).join(', ')}
        style={styles.chart}>
        {days.map((d) => (
          <View key={d.day} style={styles.column}>
            <View style={[styles.bar, { height: Math.max(4, (d.profit / highest) * BAR_MAX) }, d === today && styles.barToday]} />
            <Text style={[styles.day, d === today && styles.dayToday]}>{weekday(d.day)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.store}>
        <Icon name={open ? 'map-pin' : 'x'} color={open ? colors.green : colors.muted} />
        <View style={styles.flex} accessibilityLiveRegion="polite">
          <Text style={styles.storeTitle}>{open ? strings.storeOpen : strings.storeClosed}</Text>
          <Text style={styles.storeText}>
            {!open ? strings.locationRemoved : merchant.on_map ? strings.locationShared : strings.locationMissing}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={open ? strings.closeStore : strings.openStore}
          accessibilityState={{ disabled: busy, busy }}
          disabled={busy}
          onPress={onToggle}
          style={({ pressed }) => [styles.toggle, open ? styles.toggleClose : styles.toggleOpen, pressed && styles.pressed]}>
          {busy
            ? <ActivityIndicator size="small" color={open ? colors.text : colors.card} />
            : <Text style={[styles.toggleText, !open && styles.toggleTextOpen]}>{open ? strings.close : strings.open}</Text>}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderRadius: 18, padding: 17, backgroundColor: colors.greenSoft },
  label: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.text, fontVariant: ['tabular-nums'] },
  amountRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  amount: { fontFamily: fonts.title, fontSize: 27, lineHeight: 32, color: colors.text },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, backgroundColor: colors.greenDark },
  pillDown: { backgroundColor: colors.danger },
  pillText: { fontFamily: fonts.bold, fontSize: 13, color: colors.card },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 7, marginTop: 12 },
  column: { flex: 1, alignItems: 'center', gap: 4 },
  bar: { alignSelf: 'stretch', borderTopLeftRadius: 8, borderTopRightRadius: 8, borderBottomLeftRadius: 2, borderBottomRightRadius: 2, backgroundColor: colors.bar },
  barToday: { backgroundColor: colors.clay },
  day: { fontFamily: fonts.semibold, fontSize: 12, color: colors.muted },
  dayToday: { fontFamily: fonts.bold, color: colors.text },
  store: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, paddingVertical: 4, paddingLeft: 13, paddingRight: 5, borderRadius: 14, backgroundColor: colors.card },
  storeTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  storeText: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  toggle: { minWidth: 64, minHeight: 48, paddingHorizontal: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  toggleOpen: { backgroundColor: colors.green },
  toggleClose: { backgroundColor: colors.cream },
  toggleText: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  toggleTextOpen: { color: colors.card },
  pressed: { opacity: 0.7 },
});
