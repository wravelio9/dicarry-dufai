import { Link, type Href } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BarChart } from '@/components/bar-chart';
import { Icon } from '@/components/icon';
import { Enter } from '@/components/motion';
import { Segmented } from '@/components/segmented';
import { BestPill, changeOf, TrendPill } from '@/components/trend-pill';
import { rupiah } from '@/lib/format';
import { DAYS, FORECAST, MONTH, MONTH_PROFITS, profitOf, TODAY, WEEK_PROFITS, YEAR, type Totals } from '@/report/data';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.report;
type Period = 'day' | 'month' | 'year';

const date = new Date(`${DAYS[DAYS.length - 1].day}T00:00:00Z`);
const month = date.getUTCMonth();
const weekday = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay();
const lastMonth = MONTH_PROFITS[month - 1];
const best = MONTH_PROFITS.indexOf(Math.max(...MONTH_PROFITS));

const VIEWS: Record<Period, { title: string; totals: Totals; change?: number | null; bars: ComponentProps<typeof BarChart>['bars'] }> = {
  day: {
    title: `${strings.weekdaysLong[date.getUTCDay()]}, ${date.getUTCDate()} ${strings.months[month].slice(0, 3)}`,
    totals: TODAY,
    change: changeOf(DAYS[DAYS.length - 1].profit, DAYS[DAYS.length - 2].profit),
    bars: DAYS.map((d) => ({ label: strings.weekdays[weekday(d.day)], value: d.profit })),
  },
  month: {
    title: `${strings.months[month]} ${date.getUTCFullYear()}`,
    totals: MONTH,
    change: changeOf(profitOf(MONTH), lastMonth),
    bars: WEEK_PROFITS.map((value, n) => ({ label: t.week(n + 1), value })),
  },
  year: {
    title: String(date.getUTCFullYear()),
    totals: YEAR,
    bars: MONTH_PROFITS.map((value, n) => ({ label: strings.months[n][0], name: strings.months[n], value })),
  },
};

const ROWS: { key: keyof Totals; color: string }[] = [
  { key: 'revenue', color: colors.clay },
  { key: 'cogs', color: colors.bar },
  { key: 'waste', color: colors.danger },
  { key: 'other', color: '#CEC2B2' },
];

export default function ReportScreen() {
  const insets = useSafeAreaInsets();
  const [period, setPeriod] = useState<Period>('day');
  const { title, totals, change, bars } = VIEWS[period];

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>{strings.tabs.report}</Text>
          <Text style={styles.small}>{title}</Text>
        </View>
        <Segmented
          value={period}
          onChange={setPeriod}
          options={(['day', 'month', 'year'] as const).map((key) => ({ key, label: t.periods[key] }))}
        />

        <Enter key={period} y={12} style={styles.period}>
          <View style={styles.profit}>
            <Text style={styles.label}>{t.profit}</Text>
            <View style={styles.amountRow}>
              <Text style={styles.amount}>{rupiah(profitOf(totals))}</Text>
              {period === 'year' && <BestPill text={t.best(strings.months[best].slice(0, 3))} />}
              {change != null && <TrendPill change={change} />}
            </View>
            <BarChart bars={bars} />
          </View>

          <View style={styles.card}>
            {ROWS.map(({ key, color }) => (
              <View key={key} style={styles.row}>
                <View style={styles.rowText}>
                  <Text style={styles.label}>{t.rows[key]}</Text>
                  <Text style={styles.value}>{rupiah(totals[key])}</Text>
                </View>
                <View style={[styles.bar, { backgroundColor: color, width: `${Math.min(100, (totals[key] / Math.max(1, totals.revenue)) * 100)}%` }]} />
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            <Action href="/laporan/sheets" icon="table-2" label={t.sheets} />
            <Action href="/laporan/tanya" icon="sparkles" label={t.ask} primary />
          </View>

          {period === 'day' && (
            <View style={styles.card}>
              <Text accessibilityRole="header" style={styles.value}>{t.prepare}</Text>
              <Text style={styles.forecast}>{t.forecast(FORECAST.low, FORECAST.high, FORECAST.menu)}</Text>
              <Text style={styles.small}>{t.forecastBasis(FORECAST.basis)}</Text>
            </View>
          )}
          {period === 'month' && <Text style={styles.small}>{t.comparedTo(strings.months[month - 1], rupiah(lastMonth))}</Text>}
          {period === 'year' && <Text style={styles.small}>{t.perMonth(strings.months[0], strings.months[month])}</Text>}
        </Enter>
      </ScrollView>
    </View>
  );
}

function Action({ href, icon, label, primary }: { href: Href; icon: ComponentProps<typeof Icon>['name']; label: string; primary?: boolean }) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="button" style={StyleSheet.flatten([styles.action, primary && styles.primary])}>
        <Icon name={icon} size={18} color={primary ? colors.card : colors.green} />
        <Text style={[styles.actionText, primary && { color: colors.card }]}>{label}</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  content: { gap: 12, paddingHorizontal: 14, paddingTop: 8, paddingBottom: 24 },
  period: { gap: 12 },
  header: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  label: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.text },
  value: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.text, fontVariant: ['tabular-nums'] },
  profit: { padding: 17, borderRadius: 18, backgroundColor: colors.greenSoft },
  amountRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  amount: { fontFamily: fonts.title, fontSize: 25, lineHeight: 32, color: colors.text },
  card: { gap: 8, padding: 16, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  row: { gap: 5 },
  rowText: { flexDirection: 'row', justifyContent: 'space-between' },
  bar: { height: 7, minWidth: 7, borderRadius: 4 },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  primary: { borderColor: colors.green, backgroundColor: colors.green },
  actionText: { fontFamily: fonts.bold, fontSize: 13, color: colors.green },
  forecast: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.text },
});
