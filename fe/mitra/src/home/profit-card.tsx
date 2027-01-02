import { Link } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { BarChart } from '@/components/bar-chart';
import { Icon } from '@/components/icon';
import { changeOf, TrendPill } from '@/components/trend-pill';
import { rupiah } from '@/lib/format';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import type { Home } from './api';

const weekday = (day: string) => strings.weekdays[new Date(`${day}T00:00:00Z`).getUTCDay()];

type Props = { home: Home; busy: boolean; onToggle: () => void };

export function ProfitCard({ home: { merchant, days }, busy, onToggle }: Props) {
  const today = days[days.length - 1];
  const yesterday = days[days.length - 2];
  const change = changeOf(today.profit, yesterday.profit);
  const open = merchant.is_open;

  return (
    <View style={styles.card}>
      <Link href="/laporan" asChild>
        <Pressable accessibilityRole="button" accessibilityHint={strings.seeReport}>
          <Text style={styles.label}>{strings.profitToday}{today.cogs_complete ? '' : strings.estimate}</Text>
          <View style={styles.amountRow}>
            <Text style={styles.amount}>{rupiah(today.profit)}</Text>
            {change !== null && <TrendPill change={change} label={strings.vsYesterday} />}
          </View>
          <Text style={styles.label}>{strings.revenue(rupiah(today.revenue))}</Text>

          <BarChart bars={days.map((d) => ({ label: weekday(d.day), value: d.profit }))} />
        </Pressable>
      </Link>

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
